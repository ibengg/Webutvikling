# Project Setup

This guide will walk you through setting up the project, and how to run it locally.

## Prerequisites

Before starting, ensure you have the following installed on your system:

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)
- **PostgreSQL** (version 16)

---

## Step 1: Install Dependencies

1. Clone the repository to your local machine:

   ```bash
   git clone <https://git.ntnu.no/IT2810-H25/T04-Project-2.git>
   cd T04-Project-2
   ```

2. Install project dependencies:

   ```bash
   npm install
   ```

---

## Step 2: Create `.env` Files

### Backend `.env`

Create backend/.env with:

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/movie_db"

# Server
PORT=3001
NODE_ENV=development

# JWT Secret (IMPORTANT: Change this for security!)
JWT_SECRET="your-super-secret-jwt-key-change-this"

# TMDB API (Optional - for real movie data)
TMDB_API_KEY="your_tmdb_api_key_here"
TMDB_BASE_URL="https://api.themoviedb.org/3"

# Frontend URL
FRONTEND_URL="http://localhost:5173"

```

### Frontend `.env`

```bash
Create frontend/.env with:
VITE_API_URL="http://localhost:3001/graphql"
VITE_GRAPHQL_ENDPOINT="http://localhost:3001/graphql"

```

---

## Step 3: Run the Project

*Before completing this step, ensure that you have followed the [Database Connection Tutorial](db_setup.md).*

1. Open a new terminal, and run the project:

   ```bash
   npm run dev
   ```

2. Open your browser and navigate to <http://localhost:5173/> to open the application.
3. To test API queries directly in the database, navigate to GraphQL <http://localhost:3001/graphql>
