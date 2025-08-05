"""
Authentication API endpoints for user registration, login, and management
"""

from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, Any

from app.core.database import get_db
from app.models.user import User, UserRole
from app.schemas.auth import (
    UserRegister as UserCreate, UserResponse, UserLogin as LoginRequest, 
    LoginResponse, UserUpdate, RefreshTokenRequest,
    TokenResponse, MessageResponse
)
from app.services.auth_service import AuthService
from app.api.deps import (
    get_current_user, get_current_active_user, require_role,
    require_admin, security
)

# Create router
router = APIRouter(tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(
    user_create: UserCreate,
    db: AsyncSession = Depends(get_db)
) -> UserResponse:
    """
    Register a new user
    
    Args:
        user_create: User registration data
        db: Database session
        
    Returns:
        Created user information
        
    Raises:
        HTTPException: If email already exists or registration fails
    """
    user = await AuthService.create_user(db, user_create)
    return UserResponse.model_validate(user)

@router.post("/login", response_model=LoginResponse)
async def login_user(
    login_request: LoginRequest,
    db: AsyncSession = Depends(get_db)
) -> LoginResponse:
    """
    User login with email and password
    
    Args:
        login_request: Login credentials
        db: Database session
        
    Returns:
        Login response with tokens and user info
        
    Raises:
        HTTPException: If credentials are invalid
    """
    # Development mode - accept any credentials
    from app.core.config import settings
    from datetime import datetime
    from app.schemas.base import RoleEnum
    if settings.is_development:
        # Return mock successful login
        user_data = UserResponse(
            id=1,
            email=login_request.email,
            first_name="Admin",
            last_name="User",
            full_name="Admin User",
            role=RoleEnum.ADMIN,
            is_active=True,
            created_at=datetime.now(),
            updated_at=datetime.now(),
            last_login=datetime.now()
        )
        return LoginResponse(
            access_token="dev_access_token_123",
            refresh_token="dev_refresh_token_123",
            token_type="bearer",
            expires_in=30 * 60,  # 30 minutes
            user=user_data
        )
    
    # Production mode - use real authentication
    result = await AuthService.login_user(db, login_request)
    return LoginResponse.model_validate(result)

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_active_user)
) -> UserResponse:
    """
    Get current authenticated user information
    
    Args:
        current_user: Current authenticated user
        
    Returns:
        Current user information
    """
    # Development mode - return mock user
    from app.core.config import settings
    from datetime import datetime
    from app.schemas.base import RoleEnum
    if settings.is_development:
        return UserResponse(
            id=1,
            email="admin@reprotech.com",
            first_name="Admin",
            last_name="User",
            full_name="Admin User", 
            role=RoleEnum.ADMIN,
            is_active=True,
            created_at=datetime.now(),
            updated_at=datetime.now(),
            last_login=datetime.now()
        )
    
    # Production mode
    return UserResponse.model_validate(current_user)

@router.post("/logout", response_model=MessageResponse)
async def logout_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    refresh_token: RefreshTokenRequest | None = None
) -> MessageResponse:
    """
    Logout user by blacklisting tokens
    
    Args:
        request: FastAPI request object
        credentials: Authorization credentials
        refresh_token: Optional refresh token to blacklist
        
    Returns:
        Logout confirmation message
    """
    access_token = credentials.credentials
    refresh_token_str = refresh_token.refresh_token if refresh_token else None
    
    result = AuthService.logout_user(access_token, refresh_token_str)
    return MessageResponse(message=result["message"])

@router.post("/refresh", response_model=TokenResponse)
async def refresh_access_token(
    refresh_request: RefreshTokenRequest
) -> TokenResponse:
    """
    Refresh access token using refresh token
    
    Args:
        refresh_request: Refresh token request
        
    Returns:
        New access token
        
    Raises:
        HTTPException: If refresh token is invalid
    """
    result = AuthService.refresh_access_token(refresh_request.refresh_token)
    return TokenResponse.model_validate(result)

@router.put("/me", response_model=UserResponse)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
) -> UserResponse:
    """
    Update current user information
    
    Args:
        user_update: Updated user data
        current_user: Current authenticated user
        db: Database session
        
    Returns:
        Updated user information
    """
    # Development mode - return mock user
    from app.core.config import settings
    from datetime import datetime
    from app.schemas.base import RoleEnum
    if settings.is_development:
        return UserResponse(
            id=1,
            email="admin@reprotech.com",
            first_name="Admin",
            last_name="User",
            full_name="Admin User", 
            role=RoleEnum.ADMIN,
            is_active=True,
            created_at=datetime.now(),
            updated_at=datetime.now(),
            last_login=datetime.now()
        )
    
    # Production mode - use real user data
    updated_user = await AuthService.update_user(db, current_user.id, user_update)
    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return UserResponse.model_validate(updated_user)

# Admin-only endpoints
@router.get("/users/{user_id}", response_model=UserResponse)
async def get_user_by_id(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin)
) -> UserResponse:
    """
    Get user by ID (admin only)
    
    Args:
        user_id: User UUID
        db: Database session
        current_user: Current admin user
        
    Returns:
        User information
        
    Raises:
        HTTPException: If user not found
    """
    user = await AuthService.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return UserResponse.model_validate(user)

@router.put("/users/{user_id}", response_model=UserResponse)
async def update_user_by_id(
    user_id: int,
    user_update: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin)
) -> UserResponse:
    """
    Update user by ID (admin only)
    
    Args:
        user_id: User UUID
        user_update: Updated user data
        db: Database session
        current_user: Current admin user
        
    Returns:
        Updated user information
    """
    updated_user = await AuthService.update_user(db, user_id, user_update)
    return UserResponse.model_validate(updated_user)

@router.delete("/users/{user_id}", response_model=MessageResponse)
async def deactivate_user_by_id(
    user_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin)
) -> MessageResponse:
    """
    Deactivate user by ID (admin only)
    
    Args:
        user_id: User UUID
        db: Database session
        current_user: Current admin user
        
    Returns:
        Deactivation confirmation message
    """
    await AuthService.deactivate_user(db, user_id)
    return MessageResponse(message="User deactivated successfully", detail="User has been successfully deactivated")

# Example protected endpoints with different role requirements
@router.get("/admin-only", response_model=MessageResponse)
async def admin_only_endpoint(
    current_user: User = Depends(require_role([UserRole.ADMIN]))
) -> MessageResponse:
    """
    Example endpoint that requires admin role
    
    Args:
        current_user: Current admin user
        
    Returns:
        Success message
    """
    return MessageResponse(message=f"Welcome, admin {current_user.full_name}!")

@router.get("/researcher-or-admin", response_model=MessageResponse)
async def researcher_or_admin_endpoint(
    current_user: User = Depends(require_role([UserRole.VETERINARIAN, UserRole.ADMIN]))
) -> MessageResponse:
    """
    Example endpoint that requires researcher or admin role
    
    Args:
        current_user: Current user with required role
        
    Returns:
        Success message
    """
    return MessageResponse(
        message=f"Welcome, {current_user.role.value} {current_user.full_name}!"
    )

@router.get("/any-authenticated", response_model=MessageResponse)
async def any_authenticated_endpoint(
    current_user: User = Depends(get_current_active_user)
) -> MessageResponse:
    """
    Example endpoint that requires any authenticated user
    
    Args:
        current_user: Current authenticated user
        
    Returns:
        Success message
    """
    return MessageResponse(
        message=f"Welcome, {current_user.full_name}! Your role is {current_user.role.value}"
    )
