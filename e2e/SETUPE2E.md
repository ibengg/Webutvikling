# E2E Testing Setup Guide

## Prerequisites
- Node.js 18+
- PostgreSQL installed and running
- Access to the test database

## Setup Instructions

### 1. Install Dependencies
```bash
# Install project dependencies (if not already done)
npm install

# Install Playwright browsers
npx playwright install
```

### 2. Configure Test Environment
```bash
# Copy the test environment template
cp .env.test.example .env.test

# Edit .env.test with your PostgreSQL credentials
# Update these values:
TEST_DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/movie_test"
```

### 3. Setup Test Database
```bash
# Create test database
createdb movie_test

# Run migrations on test database
cd backend
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/movie_test" npx prisma migrate deploy
cd ..
```

### 4. Run E2E Tests

#### Option A: With UI (Recommended for debugging)
```bash
npm run test:e2e:ui
```

#### Option B: Headless
```bash
npm run test:e2e
```

## Troubleshooting

### Port Issues
- Backend runs on port 3001
- Frontend runs on port 5173
- Kill existing processes: `pkill -f node`

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env.test`

### Missing Dependencies
```bash
sudo apt-get install libavif13  # Linux only
```

## Test Coverage
Currently testing:
- Movie loading from database
- Search functionality
- Genre filtering
