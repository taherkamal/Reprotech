"""
Health check endpoint for the Reprotech API.
"""

from fastapi import APIRouter

router = APIRouter()

@router.get("/health")
def check():
    """
    Health check endpoint to verify the API is running.
    
    Returns:
        dict: Status information
    """
    return {"status": "ok"} 