"""
Authentication Schemas
Defines schemas for user authentication and authorization
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .base import BaseSchema, RoleEnum, StatusEnum

class UserLogin(BaseSchema):
    """User login request schema"""
    email: str = Field(description="User email address")
    password: str = Field(min_length=8, description="User password")

class UserRegister(BaseSchema):
    """User registration request schema"""
    email: str = Field(description="User email address")
    password: str = Field(min_length=8, description="User password")
    first_name: str = Field(min_length=1, max_length=100, description="User first name")
    last_name: str = Field(min_length=1, max_length=100, description="User last name")
    role: RoleEnum = Field(default=RoleEnum.USER, description="User role")

class UserUpdate(BaseSchema):
    """User update request schema"""
    first_name: Optional[str] = Field(None, max_length=100, description="User first name")
    last_name: Optional[str] = Field(None, max_length=100, description="User last name")
    role: Optional[RoleEnum] = Field(None, description="User role")
    is_active: Optional[bool] = Field(None, description="User active status")

class UserResponse(BaseSchema):
    """User response schema"""
    id: int = Field(description="User ID")
    email: str = Field(description="User email address")
    first_name: Optional[str] = Field(None, description="User first name")
    last_name: Optional[str] = Field(None, description="User last name")
    full_name: Optional[str] = Field(None, description="User full name")
    role: RoleEnum = Field(description="User role")
    is_active: bool = Field(description="User active status")
    created_at: Optional[datetime] = Field(None, description="Account creation timestamp")
    updated_at: Optional[datetime] = Field(None, description="Last update timestamp")
    last_login: Optional[datetime] = Field(None, description="Last login timestamp")

class TokenResponse(BaseSchema):
    """Token response schema"""
    access_token: str = Field(description="JWT access token")
    refresh_token: str = Field(description="JWT refresh token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: int = Field(description="Token expiration time in seconds")

class LoginResponse(BaseSchema):
    """Login response schema"""
    user: UserResponse = Field(description="User information")
    access_token: str = Field(description="JWT access token")
    refresh_token: str = Field(description="JWT refresh token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: Optional[int] = Field(None, description="Token expiration time in seconds")

class RefreshTokenRequest(BaseSchema):
    """Refresh token request schema"""
    refresh_token: str = Field(description="JWT refresh token")

class PasswordChange(BaseSchema):
    """Password change request schema"""
    current_password: str = Field(description="Current password")
    new_password: str = Field(min_length=8, description="New password")

class PasswordReset(BaseSchema):
    """Password reset request schema"""
    email: str = Field(description="User email address")

class PasswordResetConfirm(BaseSchema):
    """Password reset confirmation schema"""
    token: str = Field(description="Password reset token")
    new_password: str = Field(min_length=8, description="New password")

class MessageResponse(BaseSchema):
    """Simple message response schema"""
    message: str = Field(description="Response message")
    detail: Optional[str] = Field(None, description="Additional details") 
