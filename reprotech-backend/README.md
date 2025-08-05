# Reprotech Backend API

High-performance, scalable backend for the Reprotech biotechnology platform, specializing in genomic analysis, reproduction tracking, and animal management.

## 🚀 Features

- **Async FastAPI Framework**: Built for high performance with async/await support
- **Modular Architecture**: Clean separation of concerns with modular design
- **Genomic Analysis**: Advanced SNP data processing and kinship calculations
- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Background Tasks**: Celery integration for long-running genomic computations
- **Caching**: Redis integration for performance optimization
- **Object Storage**: MinIO/S3 compatible storage for large files
- **Database**: PostgreSQL with async SQLAlchemy ORM
- **API Documentation**: Auto-generated OpenAPI/Swagger documentation
- **Health Monitoring**: Built-in health checks and metrics

## 📋 Prerequisites

- Docker and Docker Compose
- Python 3.11+ (for local development)
- PostgreSQL 15+
- Redis 7+

## 🛠️ Quick Start

### Using Docker Compose (Recommended)

1. Clone the repository and navigate to the backend directory:
   ```bash
   cd reprotech-backend
   ```

2. Copy the environment file:
   ```bash
   cp .env.example .env
   ```

3. Start all services:
   ```bash
   docker-compose up -d
   ```

4. Check service health:
   ```bash
   docker-compose ps
   ```

5. Access the services:
   - API: http://localhost:8000
   - API Docs: http://localhost:8000/api/v1/docs
   - MinIO Console: http://localhost:9001
   - Flower (Celery monitoring): http://localhost:5555

### Local Development

1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run database migrations:
   ```bash
   alembic upgrade head
   ```

4. Start the development server:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

## 📁 Project Structure

```
reprotech-backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── endpoints/     # API endpoints
│   │       │   ├── auth.py    # Authentication endpoints
│   │       │   ├── animals.py # Animal management
│   │       │   ├── customers.py # Customer management
│   │       │   ├── genomics.py # Genomic analysis
│   │       │   └── snp_data.py # SNP data handling
│   │       └── router.py      # API router aggregator
│   ├── core/                  # Core configurations
│   │   ├── config.py         # Settings management
│   │   ├── database.py       # Database setup
│   │   └── celery_app.py     # Celery configuration
│   ├── models/               # SQLAlchemy models
│   ├── schemas/              # Pydantic schemas
│   ├── services/             # Business logic
│   ├── tasks/                # Background tasks
│   └── main.py              # FastAPI app entry point
├── alembic/                  # Database migrations
├── docker/                   # Docker configurations
├── tests/                    # Test suite
├── docker-compose.yml        # Docker Compose config
├── Dockerfile               # Docker image definition
├── requirements.txt         # Python dependencies
└── .env.example            # Environment variables template
```

## 🔑 API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/refresh` - Refresh access token
- `GET /api/v1/auth/me` - Get current user info

### Animals
- `GET /api/v1/animals` - List animals with pagination
- `GET /api/v1/animals/{id}` - Get animal details
- `POST /api/v1/animals` - Create new animal
- `PATCH /api/v1/animals/{id}` - Update animal
- `DELETE /api/v1/animals/{id}` - Delete animal

### Customers
- `GET /api/v1/customers` - List customers
- `GET /api/v1/customers/{id}` - Get customer details
- `POST /api/v1/customers` - Create customer
- `GET /api/v1/customers/{id}/animals` - Get customer's animals

### Genomics
- `POST /api/v1/genomics/analyses` - Create genomic analysis
- `GET /api/v1/genomics/analyses` - List analyses
- `POST /api/v1/genomics/kinship` - Run kinship analysis
- `POST /api/v1/genomics/parentage` - Discover parentage

### SNP Data
- `POST /api/v1/snp-data/imports` - Import SNP data
- `GET /api/v1/snp-data/animals/{id}/summary` - Get SNP summary
- `POST /api/v1/snp-data/query` - Query SNP data

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. To access protected endpoints:

1. Login using `/api/v1/auth/login` with credentials:
   - Username: `admin@reprotech.com`
   - Password: `admin123`

2. Include the access token in subsequent requests:
   ```
   Authorization: Bearer <access_token>
   ```

## 🧪 Testing

Run the test suite:
```bash
pytest
```

With coverage:
```bash
pytest --cov=app --cov-report=html
```

## 🚀 Production Deployment

1. Update `.env` with production values:
   - Generate a secure `SECRET_KEY`
   - Use production database credentials
   - Set `DEBUG=false` and `ENVIRONMENT=production`

2. Build the production image:
   ```bash
   docker build -t reprotech-backend:latest .
   ```

3. Use a production-grade server setup:
   - Place behind a reverse proxy (Nginx/Traefik)
   - Enable SSL/TLS
   - Set up monitoring and logging
   - Configure backups

## 📊 Performance Optimization

- **Connection Pooling**: Configured for optimal database connections
- **Caching**: Redis caching for frequently accessed data
- **Async Operations**: Non-blocking I/O for better concurrency
- **Background Tasks**: Heavy computations offloaded to Celery
- **Query Optimization**: Indexed database fields for fast lookups

## 🔧 Environment Variables

Key environment variables (see `.env.example` for full list):

- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `SECRET_KEY`: JWT signing key
- `CORS_ORIGINS`: Allowed CORS origins
- `MAX_SNP_BATCH_SIZE`: Maximum SNP batch processing size

## 📝 License

This project is proprietary software for Reprotech.

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Submit a pull request

## 📞 Support

For support, please contact the Reprotech development team. 