#!/bin/bash

echo "🧪 Running Reprotech API Tests..."

cd "$(dirname "$0")/../reprotech-backend"
source .venv/bin/activate

# Test 1: Check if API imports correctly
echo "1️⃣ Testing API imports..."
python test_api.py

if [ $? -eq 0 ]; then
    echo "✅ API imports test passed"
else
    echo "❌ API imports test failed"
    exit 1
fi

# Test 2: Quick endpoint test
echo ""
echo "2️⃣ Testing development endpoints..."
python quick_test.py

if [ $? -eq 0 ]; then
    echo "✅ Development endpoints test passed"
else
    echo "❌ Development endpoints test failed"
    exit 1
fi

# Test 3: Database connection
echo ""
echo "3️⃣ Testing database connection..."
python -c "
import asyncio
import sys
import os
from pathlib import Path

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

# Set environment variables
os.environ['DATABASE_URL'] = 'sqlite+aiosqlite:///./sample_data.db'
os.environ['SECRET_KEY'] = 'dev-secret-key-for-testing-only-change-in-production'
os.environ['ENVIRONMENT'] = 'development'
os.environ['DEBUG'] = 'true'
os.environ['ENABLE_DATABASE'] = 'true'

async def test_db():
    try:
        from app.core.database import get_db
        from sqlalchemy.ext.asyncio import create_async_engine
        
        engine = create_async_engine('sqlite+aiosqlite:///./sample_data.db')
        async with engine.begin() as conn:
            result = await conn.execute('SELECT 1')
            print('✅ Database connection successful')
        await engine.dispose()
    except Exception as e:
        print(f'❌ Database connection failed: {e}')
        return False
    return True

if not asyncio.run(test_db()):
    exit(1)
"

if [ $? -eq 0 ]; then
    echo "✅ Database connection test passed"
else
    echo "❌ Database connection test failed"
    exit 1
fi

echo ""
echo "🎉 All tests passed! Your environment is ready for development."
