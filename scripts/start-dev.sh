#!/bin/bash

echo "🚀 Starting Reprotech Development Environment..."

# Function to check if a process is running on a port
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

# Function to start backend
start_backend() {
    echo "🐍 Starting FastAPI Backend Server..."
    cd "$(dirname "$0")/../reprotech-backend"
    
    # Activate virtual environment
    source .venv/bin/activate
    
    # Check if port 8002 is already in use
    if check_port 8002; then
        echo "⚠️  Port 8002 is already in use. Stopping existing process..."
        pkill -f "uvicorn.*8002" || true
        sleep 2
    fi
    
    # Start the backend server
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8002 &
    BACKEND_PID=$!
    
    echo "✅ Backend server starting on http://localhost:8002"
    echo "📚 API Documentation: http://localhost:8002/docs"
}

# Function to start frontend
start_frontend() {
    echo "⚛️  Starting React Frontend Server..."
    cd "$(dirname "$0")/../reprotech-frontend"
    
    # Check if port 5174 is already in use
    if check_port 5174; then
        echo "⚠️  Port 5174 is already in use. Stopping existing process..."
        pkill -f "vite.*5174" || true
        sleep 2
    fi
    
    # Start the frontend server
    npm run dev &
    FRONTEND_PID=$!
    
    echo "✅ Frontend server starting on http://localhost:5174"
}

# Function to setup database
setup_database() {
    echo "🗄️ Setting up database..."
    cd "$(dirname "$0")/../reprotech-backend"
    source .venv/bin/activate
    
    python setup_simple_db.py
    python populate_sample_data.py
    
    echo "✅ Database setup complete"
}

# Main execution
case "${1:-all}" in
    "backend")
        start_backend
        ;;
    "frontend")
        start_frontend
        ;;
    "db")
        setup_database
        ;;
    "all")
        setup_database
        start_backend
        sleep 3
        start_frontend
        ;;
    *)
        echo "Usage: $0 [backend|frontend|db|all]"
        echo "  backend  - Start only the backend server"
        echo "  frontend - Start only the frontend server"
        echo "  db       - Setup database only"
        echo "  all      - Setup database and start both servers (default)"
        exit 1
        ;;
esac

# If starting all, wait for user input to stop
if [ "${1:-all}" = "all" ]; then
    echo ""
    echo "🎉 Development environment is ready!"
    echo "   Frontend: http://localhost:5174"
    echo "   Backend:  http://localhost:8002"
    echo "   API Docs: http://localhost:8002/docs"
    echo ""
    echo "Press Ctrl+C to stop all servers..."
    
    # Wait for Ctrl+C
    trap 'echo "🛑 Stopping servers..."; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit' INT
    wait
fi
