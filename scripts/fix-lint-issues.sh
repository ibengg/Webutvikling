#!/bin/bash
# fix-lint-issues.sh - Fix common linting issues

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

# Navigate to root directory
cd "$ROOT_DIR"

echo "Fixing Common Linting Issues"
echo "================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Create .eslintignore files
echo -e "\n${YELLOW}Creating .eslintignore files...${NC}"

# Frontend .eslintignore
cat > frontend/.eslintignore << EOF
node_modules/
dist/
coverage/
test-results/
*.config.js
*.config.ts
vite-env.d.ts
public/
EOF
echo -e "${GREEN}✅ Created frontend/.eslintignore${NC}"

# Backend .eslintignore
cat > backend/.eslintignore << EOF
node_modules/
dist/
coverage/
test-results/
*.config.js
*.config.ts
EOF
echo -e "${GREEN}✅ Created backend/.eslintignore${NC}"

# Add coverage directories to .gitignore if not already there
echo -e "\n${YELLOW}Updating .gitignore files...${NC}"

# Frontend .gitignore
if ! grep -q "coverage" frontend/.gitignore 2>/dev/null; then
    echo -e "\n# Test outputs\ncoverage/\ntest-results/\n*.lcov" >> frontend/.gitignore
    echo -e "${GREEN}✅ Updated frontend/.gitignore${NC}"
fi

# Backend .gitignore
if ! grep -q "coverage" backend/.gitignore 2>/dev/null; then
    echo -e "\n# Test outputs\ncoverage/\ntest-results/\n*.lcov" >> backend/.gitignore
    echo -e "${GREEN}✅ Updated backend/.gitignore${NC}"
fi

# Clean up coverage directories
echo -e "\n${YELLOW}Cleaning up coverage directories...${NC}"
rm -rf frontend/coverage backend/coverage
echo -e "${GREEN}✅ Removed coverage directories${NC}"

# Try to auto-fix linting issues
echo -e "\n${YELLOW}Attempting to auto-fix linting issues...${NC}"

cd frontend
echo "Auto-fixing Frontend..."
npx eslint . --ext .ts,.tsx --fix 2>/dev/null || true

cd ../backend
echo "Auto-fixing Backend..."
npx eslint . --ext .ts --fix 2>/dev/null || true

cd ..

echo -e "\n${GREEN}✨ Fixes applied!${NC}"
echo ""
