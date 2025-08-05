"""
Celery configuration for background task processing.
Handles long-running genomic analysis and data processing tasks.
"""

from celery import Celery

from app.core.config import settings


# Create Celery instance
celery_app = Celery(
    "reprotech",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=["app.tasks.genomic_tasks"]
)

# Configure Celery
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    result_expires=3600,  # Results expire after 1 hour
    task_track_started=True,
    task_time_limit=settings.GENOMIC_PROCESSING_TIMEOUT,  # Hard time limit
    task_soft_time_limit=settings.GENOMIC_PROCESSING_TIMEOUT - 60,  # Soft time limit
    worker_prefetch_multiplier=1,  # Disable prefetching for long tasks
    worker_max_tasks_per_child=50,  # Restart worker after 50 tasks to prevent memory leaks
    beat_schedule={
        # Add scheduled tasks here
        # Example:
        # "cleanup-old-analyses": {
        #     "task": "app.tasks.genomic_tasks.cleanup_old_analyses",
        #     "schedule": 86400.0,  # Daily
        # },
    }
)

# Configure task routes
celery_app.conf.task_routes = {
    "app.tasks.genomic_tasks.*": {"queue": "genomics"},
    "app.tasks.data_import.*": {"queue": "imports"},
    "app.tasks.reports.*": {"queue": "reports"},
}

# Task priorities
celery_app.conf.task_annotations = {
    "app.tasks.genomic_tasks.process_kinship_analysis": {"priority": 5},
    "app.tasks.genomic_tasks.process_parentage_discovery": {"priority": 5},
    "app.tasks.genomic_tasks.process_snp_import": {"priority": 3},
} 