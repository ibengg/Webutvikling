#!/bin/bash

set -e  # Exit on any error

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   Project Setup${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Detect OS
OS="unknown"
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
    echo -e "${GREEN}Detected: Linux${NC}"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="mac"
    echo -e "${GREEN}Detected: macOS${NC}"
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    OS="windows"
    echo -e "${GREEN}Detected: Windows (Git Bash/WSL)${NC}"
else
    echo -e "${YELLOW}Could not detect OS. Assuming Linux...${NC}"
    OS="linux"
fi
echo ""

# Check PostgreSQL
echo -e "${BLUE}Checking PostgreSQL...${NC}"
if ! command -v psql &> /dev/null; then
    echo -e "${RED}PostgreSQL not found.${NC}"
    echo ""
    case $OS in
        linux)
            echo "Install with: ${YELLOW}sudo apt install postgresql postgresql-contrib${NC}"
            ;;
        mac)
            echo "Install with: ${YELLOW}brew install postgresql@16${NC}"
            echo "Or download from: https://postgresapp.com/"
            ;;
        windows)
            echo "Download from: ${YELLOW}https://www.postgresql.org/download/windows/${NC}"
            echo "Or use: ${YELLOW}choco install postgresql${NC}"
            ;;
    esac
    exit 1
fi
echo -e "${GREEN}✓ PostgreSQL installed${NC}"
echo ""

# Set postgres password based on OS
echo -e "${BLUE}Configuring PostgreSQL user...${NC}"
case $OS in
    linux)
        # Linux - use sudo
        sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';" 2>/dev/null || echo "Password already set or failed - continuing..."
        ;;
    mac)
        # macOS - try without sudo first, current user is often the superuser
        psql postgres -c "ALTER USER postgres PASSWORD 'postgres';" 2>/dev/null || \
        psql -U postgres -c "ALTER USER postgres PASSWORD 'postgres';" 2>/dev/null || \
        echo "Password already set or failed - continuing..."
        ;;
    windows)
        # Windows - assume postgres is accessible
        psql -U postgres -c "ALTER USER postgres PASSWORD 'postgres';" 2>/dev/null || \
        echo "Password already set or failed - continuing..."
        ;;
esac
echo -e "${GREEN}✓ User configured${NC}"
echo ""

# Ensure PostgreSQL service is running
echo -e "${BLUE}Checking PostgreSQL service...${NC}"
case $OS in
    linux)
        if sudo systemctl is-active --quiet postgresql; then
            echo -e "${GREEN}✓ PostgreSQL is running${NC}"
        else
            echo -e "${YELLOW}Starting PostgreSQL...${NC}"
            sudo systemctl start postgresql
            echo -e "${GREEN}✓ PostgreSQL started${NC}"
        fi
        ;;
    mac)
        # Check if postgres is running
        if pgrep -x postgres > /dev/null; then
            echo -e "${GREEN}✓ PostgreSQL is running${NC}"
        else
            echo -e "${YELLOW}Starting PostgreSQL...${NC}"
            brew services start postgresql@16 2>/dev/null || \
            pg_ctl -D /usr/local/var/postgres start 2>/dev/null || \
            echo -e "${YELLOW}⚠ Could not start automatically. Start it manually.${NC}"
        fi
        ;;
    windows)
        # On Windows, assume service is running or user will start it
        echo -e "${GREEN}✓ Assuming PostgreSQL service is running${NC}"
        echo -e "${YELLOW}If not, start it from Services or pgAdmin${NC}"
        ;;
esac
echo ""

# Install dependencies
echo -e "${BLUE}Installing dependencies...${NC}"
npm install
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

# Setup backend
echo -e "${BLUE}Setting up backend...${NC}"
cd backend

# Generate Prisma client
echo "Generating Prisma client..."
npm run prisma:generate

# Create and migrate database
echo "Creating database and running migrations..."
npx prisma migrate dev --name init

# Update .env with DATABASE_URL if not present
if ! grep -q "DATABASE_URL=" .env 2>/dev/null; then
    echo "" >> .env
    echo 'DATABASE_URL="postgresql://postgres:postgres@localhost:5432/movie_db"' >> .env
    echo -e "${GREEN}✓ Added DATABASE_URL to .env${NC}"
fi

# Push schema
echo "Pushing schema..."
npx prisma db push

cd ..
echo -e "${GREEN}✓ Backend configured${NC}"
echo ""

# Create demo user
echo -e "${BLUE}Creating demo user...${NC}"
case $OS in
    linux)
        psql "postgresql://postgres:postgres@localhost:5432/movie_db" \
          -c "INSERT INTO \"User\"(id,email,name) VALUES ('demo-user', 'demo@example.com', 'Demo') ON CONFLICT (id) DO NOTHING;"
        ;;
    mac)
        psql "postgresql://postgres:postgres@localhost:5432/movie_db" \
          -c "INSERT INTO \"User\"(id,email,name) VALUES ('demo-user', 'demo@example.com', 'Demo') ON CONFLICT (id) DO NOTHING;"
        ;;
    windows)
        PGPASSWORD=postgres psql -U postgres -d movie_db \
          -c "INSERT INTO \"User\"(id,email,name) VALUES ('demo-user', 'demo@example.com', 'Demo') ON CONFLICT (id) DO NOTHING;"
        ;;
esac
echo -e "${GREEN}✓ Demo user created${NC}"
echo ""

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   Setup Complete! ${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "Run: ${BLUE}npm run dev${NC}"
echo ""