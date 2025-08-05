# Reprotech Quick Start in Codespace

## Automatic Setup
This package is optimized for GitHub Codespace with automatic dependency installation.

## What Happens Automatically
1. Python 3.11 + Node.js 18 installation
2. Backend dependencies from requirements.txt
3. Frontend dependencies from package.json
4. Database setup with sample data
5. VS Code configuration and tasks

## First Commands (after Codespace opens)
```bash
# Test environment
./scripts/test-env.sh

# Start development servers
./scripts/start-dev.sh

# Or use VS Code Command Palette:
# Ctrl+Shift+P -> "Tasks: Run Task" -> "Start Both Servers"
```

## Access URLs
- Frontend: http://localhost:5174
- Backend: http://localhost:8002  
- API Docs: http://localhost:8002/docs

## Package Size Optimization
- Source code included
- Configuration files included
- Dependencies excluded (auto-installed)
- Virtual environments excluded
- Node modules excluded
- Database files excluded (auto-created)

Your veterinary biotechnology platform ready in 3-5 minutes!
