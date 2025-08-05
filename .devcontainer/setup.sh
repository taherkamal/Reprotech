#!/bin/bash

echo "🚀 Setting up Reprotech Development Environment..."

# Update system packages
sudo apt-get update

# Install system dependencies
sudo apt-get install -y postgresql-client sqlite3 git curl

# Set up Python virtual environment for backend
echo "🐍 Setting up Python backend environment..."
cd /workspaces/reprotech/reprotech-backend
python -m venv .venv
source .venv/bin/activate

# Install Python dependencies
pip install --upgrade pip
pip install -r requirements.txt

# Install additional development tools
pip install pytest pytest-asyncio httpx

echo "📦 Setting up Node.js frontend environment..."
cd /workspaces/reprotech/reprotech-frontend
npm install

# Create environment files if they don't exist
echo "⚙️ Setting up environment configuration..."

# Backend environment
cd /workspaces/reprotech/reprotech-backend
if [ ! -f .env ]; then
    cat > .env << EOF
# Development Environment
DATABASE_URL=sqlite+aiosqlite:///./sample_data.db
SECRET_KEY=dev-secret-key-for-testing-only-change-in-production
ENVIRONMENT=development
DEBUG=true
ENABLE_DATABASE=true
ACCESS_TOKEN_EXPIRE_MINUTES=60
EOF
fi

# Frontend environment
cd /workspaces/reprotech/reprotech-frontend
if [ ! -f .env ]; then
    cat > .env << EOF
VITE_API_URL=http://localhost:8002
VITE_ENVIRONMENT=development
VITE_DEBUG=true
EOF
fi

# Set up database and sample data
echo "🗄️ Setting up database..."
cd /workspaces/reprotech/reprotech-backend
source .venv/bin/activate

# Run database setup
python setup_simple_db.py
python populate_sample_data.py

# Set permissions
echo "🔐 Setting up permissions..."
chmod +x /workspaces/reprotech/scripts/*.sh
chmod +x /workspaces/reprotech/.devcontainer/setup.sh

# Create VS Code tasks
echo "⚡ Setting up VS Code tasks..."
mkdir -p /workspaces/reprotech/.vscode

echo "✅ Development environment setup complete!"
echo ""
echo "🎯 Quick Start Commands:"
echo "  Backend:  cd reprotech-backend && source .venv/bin/activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8002"
echo "  Frontend: cd reprotech-frontend && npm run dev"
echo ""
echo "🌐 Access URLs:"
echo "  Frontend: http://localhost:5174"
echo "  Backend:  http://localhost:8002"
echo "  API Docs: http://localhost:8002/docs"
