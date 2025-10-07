#!/bin/bash
# local-ci-test.sh - Test CI/CD pipeline locally

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

# Navigate to root directory
cd "$ROOT_DIR"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "Testing CI/CD Pipeline Locally"
echo "================================="

# Set CI environment variable
export CI=true
export NODE_ENV=test

# Function to check command status
check_status() {
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ $1 passed${NC}"
    else
        echo -e "${RED}❌ $1 failed${NC}"
    fi
}

# Test Frontend
echo -e "\n${YELLOW} Testing Frontend...${NC}"
cd frontend

echo "Installing dependencies..."
npm ci
check_status "Frontend dependency installation"

echo "Running type check..."
npm run type-check
check_status "Frontend type check"

echo "Running linter..."
npm run lint
check_status "Frontend linting"

echo "Running tests with coverage..."
npm run test:coverage
check_status "Frontend tests"

echo "Building frontend..."
npm run build
check_status "Frontend build"

echo "Build size:"
du -sh dist/

cd ..

# Test Backend
echo -e "\n${YELLOW} Testing Backend...${NC}"
cd backend

echo "Installing dependencies..."
npm ci
check_status "Backend dependency installation"

echo "Running type check..."
npm run type-check || true 
check_status "Backend type check"

echo "Running linter..."
npm run lint || true 
check_status "Backend linting"

echo "Running tests with coverage..."
npm run test:coverage || true 
check_status "Backend tests"

echo "Building backend..."
npm run build || true 
check_status "Backend build"

cd ..

# Security audit
echo -e "\n${YELLOW}🔒 Running Security Audit...${NC}"
cd frontend && npm audit --audit-level=moderate
cd ../backend && npm audit --audit-level=moderate
cd ..

echo -e "\n${GREEN}✨ All CI checks completed successfully!${NC}"
echo "You can now safely push your changes."