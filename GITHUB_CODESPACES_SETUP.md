# GitHub Codespaces Setup Guide

## 📋 Overview
This document provides step-by-step instructions for uploading the Reprotech project to GitHub and setting it up in GitHub Codespaces for seamless cloud development.

## 🚀 Step 1: Upload to GitHub

### Method 1: Using GitHub CLI (Recommended)
If you have GitHub CLI installed:

```bash
# Create a new repository on GitHub
gh repo create reprotech-lean-package --public --description "Reprotech full-stack application with React/Vite frontend and FastAPI backend"

# Add the remote origin
git remote add origin https://github.com/YOUR_USERNAME/reprotech-lean-package.git

# Push to GitHub
git push -u origin master
```

### Method 2: Using GitHub Web Interface

1. **Go to GitHub.com** and sign in to your account
2. **Click "New Repository"** or go to https://github.com/new
3. **Repository Details:**
   - Repository name: `reprotech-lean-package`
   - Description: `Reprotech full-stack application with React/Vite frontend and FastAPI backend`
   - Visibility: Choose Public or Private
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
4. **Click "Create repository"**
5. **Follow the "push an existing repository" instructions:**

```bash
git remote add origin https://github.com/YOUR_USERNAME/reprotech-lean-package.git
git branch -M main
git push -u origin main
```

## 🌐 Step 2: Launch GitHub Codespaces

### Option A: From GitHub Web Interface
1. **Navigate to your repository** on GitHub.com
2. **Click the green "Code" button**
3. **Select the "Codespaces" tab**
4. **Click "Create codespace on main"**

### Option B: Direct URL
Replace `YOUR_USERNAME` with your GitHub username:
```
https://github.com/YOUR_USERNAME/reprotech-lean-package/codespaces
```

## ⚙️ Step 3: Codespace Environment Setup

### Automatic Setup
The project includes a `.devcontainer/devcontainer.json` configuration that will automatically:
- ✅ Install Python 3.11
- ✅ Install Node.js 18
- ✅ Install required VS Code extensions
- ✅ Configure development environment
- ✅ Run the setup script (`.devcontainer/setup.sh`)

### Manual Verification
Once your Codespace is ready, verify the setup:

```bash
# Check Python version
python --version

# Check Node.js version
node --version

# Verify project structure
ls -la
```

## 🏗️ Step 4: Project Setup

### Backend Setup
```bash
cd reprotech-backend

# Activate virtual environment (if not already activated)
source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Setup database
python setup_simple_db.py

# Populate sample data
python populate_sample_data.py

# Start the backend server
uvicorn app.main:app --host 0.0.0.0 --port 8002 --reload
```

### Frontend Setup
```bash
cd reprotech-frontend

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

## 🔧 Step 5: Using VS Code Tasks

The project includes pre-configured VS Code tasks for easy development:

### Available Tasks:
- **Start Frontend Development Server**: Starts the React/Vite frontend
- **Start FastAPI Backend Server**: Starts the Python FastAPI backend
- **Setup Database**: Initializes and populates the database
- **Test API**: Runs API tests

### Running Tasks:
1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type "Tasks: Run Task"
3. Select the desired task from the list

## 🌐 Step 6: Access Your Application

Once both servers are running:
- **Frontend**: Available at `https://YOUR_CODESPACE_NAME-3000.githubpreview.dev`
- **Backend API**: Available at `https://YOUR_CODESPACE_NAME-8002.githubpreview.dev`
- **API Documentation**: Available at `https://YOUR_CODESPACE_NAME-8002.githubpreview.dev/docs`

## 🛠️ Development Workflow

### Daily Development:
1. **Open your Codespace** from GitHub
2. **Pull latest changes**:
   ```bash
   git pull origin main
   ```
3. **Start development servers** using VS Code tasks or terminal commands
4. **Make your changes**
5. **Commit and push**:
   ```bash
   git add .
   git commit -m "Your commit message"
   git push origin main
   ```

### Environment Variables:
Create `.env` files in both backend and frontend directories based on the `.env.example` files provided.

## 📚 Project Structure
```
reprotech-lean-package/
├── .devcontainer/           # Codespace configuration
├── .github/workflows/       # CI/CD workflows
├── reprotech-backend/       # FastAPI Python backend
│   ├── app/                # Application code
│   ├── alembic/            # Database migrations
│   └── requirements.txt    # Python dependencies
├── reprotech-frontend/      # React/Vite frontend
│   ├── src/                # Source code
│   ├── public/             # Static assets
│   └── package.json        # Node.js dependencies
└── scripts/                # Utility scripts
```

## 🔍 Troubleshooting

### Common Issues:

1. **Port Already in Use**:
   ```bash
   # Kill process on port 8002
   lsof -ti:8002 | xargs kill -9
   
   # Kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   ```

2. **Python Virtual Environment Issues**:
   ```bash
   cd reprotech-backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

3. **Node.js Dependencies Issues**:
   ```bash
   cd reprotech-frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

## 🎯 Next Steps

1. **Set up CI/CD**: The project includes GitHub Actions workflows
2. **Configure environment variables**: Update `.env` files for your environment
3. **Database migrations**: Use Alembic for database schema changes
4. **Testing**: Run the included test suites
5. **Documentation**: Update API documentation as you develop

## 📞 Support

- Check the project's README files in each directory
- Review the API documentation at `/docs` endpoint
- Use GitHub Issues for bug reports and feature requests

---

Happy coding in the cloud! 🚀
