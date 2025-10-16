# Project Setup and Database Connection Tutorial

This guide will walk you through setting up the project, connecting to the PostgreSQL database, and initializing it for use.

---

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

## Step 2: Install and Start PostgreSQL

### Install PostgreSQL

**MacOS using homebrew:**

If you don’t already have PostgreSQL installed, you can install version 16 using Homebrew:

```bash
brew install postgresql@16
```

After installing PostgreSQL, initialize the database cluster:

```bash
initdb /usr/local/var/postgresql@16
```

Start the PostgreSQL service:

```bash
brew services start postgresql@16
```

Verify PostgreSQL is Running:

```bash
pg_ctl -D /usr/local/var/postgresql@16 status
```

---

## Step 3: Connect to PostgreSQL

1. Open the PostgreSQL terminal:

   ```bash
   psql postgres
   ```

2. Create a new database for the project:

   ```sql
   CREATE DATABASE movie_db;
   ```

3. Exit the PostgreSQL terminal:

   ```sql
   \q
   ```

---

## Step 4: Create `.env` Files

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

## Step 5: Initialize the Database with Prisma

1. Navigate to the `backend` directory:

   ```bash
   cd backend
   ```

2. Generate the Prisma Client:

   ```bash
   npx prisma generate
   ```

3. Run database migrations to create tables:

   ```bash
   npx prisma migrate dev --name init
   ```

4. (Optional) Seed the database with test data:

   ```bash
   npx prisma db seed
   ```
**If migrations fail:**

5. Reset the database and reapply migrations:

   ```bash
   npx prisma migrate reset
   npx prisma generate
   ```

---

## Step 6: Run the Project



1. Start the backend server:

   ```bash
   npm run dev
   ```

2. Start the frontend server:

   ```bash
   cd ../frontend
   npm run dev
   ```

3. Open your browser and navigate to the provided URLs to access the application.

---

## Troubleshooting

### PostgreSQL Connection Issues

- Ensure PostgreSQL is running:

  ```bash
  brew services start postgresql@16
  ```

- Verify the database exists:

  ```bash
  psql postgres
  \l
  ```

### Prisma Issues

- If you encounter issues with migrations, reset the database:

  ```bash
  npx prisma migrate reset
  ```
