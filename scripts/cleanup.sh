#!/bin/bash

echo "🧹 Cleaning up Reprotech development environment..."

# Function to kill processes by port
kill_port() {
    local port=$1
    local pids=$(lsof -ti:$port)
    if [ ! -z "$pids" ]; then
        echo "🔪 Killing processes on port $port..."
        echo $pids | xargs kill -9
    fi
}

# Kill servers
echo "🛑 Stopping development servers..."
kill_port 8002  # Backend
kill_port 5174  # Frontend

# Kill by process name as backup
pkill -f "uvicorn" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
pkill -f "npm run dev" 2>/dev/null || true

# Clean Python cache
echo "🧹 Cleaning Python cache..."
find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
find . -name "*.pyc" -delete 2>/dev/null || true

# Clean Node modules cache (optional)
if [ "$1" == "--deep" ]; then
    echo "🧹 Deep cleaning Node modules..."
    cd "$(dirname "$0")/../reprotech-frontend"
    rm -rf node_modules/.vite
    rm -rf node_modules/.cache
fi

echo "✅ Cleanup complete!"
