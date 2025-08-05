"""
Core exceptions for Reprotech backend.
Defines custom exceptions used throughout the application.
"""

from typing import Any, Dict, Optional
from fastapi import HTTPException, status


class ReprotechException(Exception):
    """Base exception for all Reprotech exceptions"""
    pass


class NotFoundException(ReprotechException, HTTPException):
    """Exception raised when a resource is not found"""
    def __init__(
        self, 
        detail: str = "Resource not found",
        headers: Optional[Dict[str, Any]] = None
    ):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=detail,
            headers=headers
        )


class ValidationException(ReprotechException, HTTPException):
    """Exception raised when validation fails"""
    def __init__(
        self, 
        detail: str = "Validation failed",
        headers: Optional[Dict[str, Any]] = None
    ):
        super().__init__(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=detail,
            headers=headers
        )


class UnauthorizedException(ReprotechException, HTTPException):
    """Exception raised when user is not authorized"""
    def __init__(
        self, 
        detail: str = "Not authorized",
        headers: Optional[Dict[str, Any]] = None
    ):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers=headers
        )


class ForbiddenException(ReprotechException, HTTPException):
    """Exception raised when access is forbidden"""
    def __init__(
        self, 
        detail: str = "Access forbidden",
        headers: Optional[Dict[str, Any]] = None
    ):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
            headers=headers
        )


class ConflictException(ReprotechException, HTTPException):
    """Exception raised when there's a conflict"""
    def __init__(
        self, 
        detail: str = "Conflict occurred",
        headers: Optional[Dict[str, Any]] = None
    ):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail=detail,
            headers=headers
        )


class BadRequestException(ReprotechException, HTTPException):
    """Exception raised for bad requests"""
    def __init__(
        self, 
        detail: str = "Bad request",
        headers: Optional[Dict[str, Any]] = None
    ):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=detail,
            headers=headers
        )
