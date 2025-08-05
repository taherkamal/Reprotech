"""
Authentication service for user management and authentication.
"""

from datetime import datetime, timedelta
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from passlib.context import CryptContext
from jose import JWTError, jwt

from app.core.config import settings
from app.models.user import User
from app.schemas.auth import UserRegister, UserLogin, UserUpdate


# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class AuthService:
    """Service for handling authentication operations."""
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        """Verify a password against its hash."""
        return pwd_context.verify(plain_password, hashed_password)
    
    @staticmethod
    def get_password_hash(password: str) -> str:
        """Hash a password."""
        return pwd_context.hash(password)
    
    @staticmethod
    def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
        """Create a JWT access token."""
        to_encode = data.copy()
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
        return encoded_jwt
    
    @staticmethod
    async def create_user(db: AsyncSession, user_create: UserRegister) -> User:
        """Create a new user."""
        # Check if user exists
        from sqlalchemy import select
        result = await db.execute(select(User).filter(User.email == user_create.email))
        existing_user = result.scalar_one_or_none()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create new user
        # Generate username from email if not provided
        username = user_create.email.split('@')[0]
        
        db_user = User(
            username=username,
            email=user_create.email,
            hashed_password=AuthService.get_password_hash(user_create.password),
            full_name=f"{user_create.first_name} {user_create.last_name}",
            is_active=True,
            is_superuser=False,
            role=user_create.role
        )
        db.add(db_user)
        await db.commit()
        await db.refresh(db_user)
        return db_user
    
    @staticmethod
    async def authenticate_user(db: AsyncSession, login_request: UserLogin) -> Optional[User]:
        """Authenticate a user."""
        # Try to find user by email
        from sqlalchemy import select
        result = await db.execute(select(User).filter(
            User.email == login_request.email
        ))
        user = result.scalar_one_or_none()
        
        if not user:
            return None
        if not AuthService.verify_password(login_request.password, user.hashed_password):
            return None
        if not user.is_active:
            return None
        
        return user
    
    @staticmethod
    async def get_user_by_id(db: AsyncSession, user_id: int) -> Optional[User]:
        """Get a user by ID."""
        from sqlalchemy import select
        result = await db.execute(select(User).filter(User.id == user_id))
        return result.scalar_one_or_none()
    
    @staticmethod
    async def update_user_password(db: AsyncSession, user: User, new_password: str) -> User:
        """Update a user's password."""
        user.hashed_password = AuthService.get_password_hash(new_password)
        await db.commit()
        await db.refresh(user)
        return user

    @staticmethod
    async def update_user(db: AsyncSession, user_id: int, user_update: UserUpdate) -> Optional[User]:
        """Update a user's details."""
        user = await AuthService.get_user_by_id(db, user_id)
        if not user:
            return None
        
        update_data = user_update.model_dump(exclude_unset=True)
        
        if "password" in update_data:
            user.hashed_password = AuthService.get_password_hash(update_data["password"])
            del update_data["password"]
            
        for key, value in update_data.items():
            setattr(user, key, value)
            
        await db.commit()
        await db.refresh(user)
        return user

    @staticmethod
    async def deactivate_user(db: AsyncSession, user_id: int) -> bool:
        """Deactivate a user."""
        user = await AuthService.get_user_by_id(db, user_id)
        if not user:
            return False
        user.is_active = False
        await db.commit()
        return True

    @staticmethod
    async def login_user(db: AsyncSession, login_request: UserLogin) -> dict:
        """Login a user and return tokens."""
        user = await AuthService.authenticate_user(db, login_request)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Create access token
        access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = AuthService.create_access_token(
            data={"sub": str(user.id)}, expires_delta=access_token_expires
        )
        
        # Create refresh token
        refresh_token_expires = timedelta(minutes=settings.REFRESH_TOKEN_EXPIRE_MINUTES)
        refresh_token = AuthService.create_access_token(
            data={"sub": str(user.id), "type": "refresh"}, expires_delta=refresh_token_expires
        )
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "username": user.username,
                "full_name": user.full_name,
                "role": user.role,
                "is_active": user.is_active,
                "is_superuser": user.is_superuser
            }
        }

    @staticmethod
    def logout_user(access_token: str, refresh_token: Optional[str] = None) -> dict:
        """Logout user (placeholder). In a real app, blacklist tokens."""
        # In a real implementation, you would add these tokens to a blacklist (e.g., Redis)
        # For now, we just return a success message.
        return {"message": "Logout successful"}

    @staticmethod
    def refresh_access_token(refresh_token: str) -> dict:
        """Refresh access token."""
        from fastapi import HTTPException, status
        try:
            payload = jwt.decode(refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            if payload.get("type") != "refresh":
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
            
            user_id = payload.get("sub")
            if user_id is None:
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

            # Create new access token
            access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
            new_access_token = AuthService.create_access_token(
                data={"sub": user_id}, expires_delta=access_token_expires
            )
            return {"access_token": new_access_token, "token_type": "bearer"}

        except JWTError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Could not validate credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
