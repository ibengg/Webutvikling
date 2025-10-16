# Project 2

## Project Description

Movie app is a full-stack web application that allows users to search, browse, and interact with movies using the TMDB database.

The goal of the project is to create a scalable, accessible, and maintainable application with:

- Frontend in React + TypeScript
- Backend in Node.js + GraphQL
- Database hosted on the group's virtual machine

## Core functionality

- Search for movie
- List-based presentation of results with pagination or infinite scroll
- Movie detail view
- Sorting and filtering of results
- Persistent user-generated data (ratings, reviews, watchlist)
- Efficient and sustainable web design choices

---

## Technology Stack

- **Frontend:** React + TypeScript, Vite, CSS
- **State Management:** Apollo Client or alternative (local state)
- **Backend:** Node.js + GraphQL
- **Database:** PostgreSQL hosted on VM
- **Testing:** Vitest for unit and component tests, automated end-to-end testing planned
- **Quality tools:** ESLint, Prettier
- **Deployment:** Apache web server on NTNU VM

---



## Project Setup and Database Connection Tutorial

This guide will walk you through setting up the project, connecting to the PostgreSQL database, and initializing it for use.

---

### Prerequisites

Before starting, ensure you have the following installed on your system:

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)
- **PostgreSQL** (version 16)

---

### Step 1: Install Dependencies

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

### Step 2: Install and Start PostgreSQL

#### Install PostgreSQL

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

### Step 3: Connect to PostgreSQL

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

### Step 4: Create `.env` Files

#### Backend `.env`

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

#### Frontend `.env`

```bash
Create frontend/.env with:
VITE_API_URL="http://localhost:3001/graphql"
VITE_GRAPHQL_ENDPOINT="http://localhost:3001/graphql"

```

### Step 5: Initialize the Database with Prisma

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

### Step 6: Run the Project

1. Open a new terminal, and run the project:

   ```bash
   npm run dev
   ```

2. Open your browser and navigate to <http://localhost:5173/> to open the application.
3. To test API queries directly in the database, navigate to GraphQL <http://localhost:3001/graphql>

---

### Troubleshooting

#### PostgreSQL Connection Issues

- Ensure PostgreSQL is running:

  ```bash
  brew services start postgresql@16
  ```

- Verify the database exists:

  ```bash
  psql postgres
  ```

#### Prisma Issues

- If you encounter issues with migrations, reset the database:

  ```bash
  npx prisma migrate reset
  ```

## Development Process

- **Git & branching**: Each feature was developed in separate branches linked to GitLab issues.
- **Commits and merges**: Commits were tied to issues for traceability; merges were done via pull requests.
- **Code review**: At least one group member reviewed each pull request before merging.
- **Issues** were systematically used to plan, assign, and track tasks.
- **Documentation:** Each phase documented in `/documentation`

---

## Use of AI

The AI tools we used were:

- Claude for helping us learn the new concepts we are implementing and debugging different issues.
- GithubCopilot for debugging and 

---

## Group Members

- Iben Gjølberg Gedde: <ibengg@stud.ntnu.no>
- Jørgen Nikolaisen: <jorgnik@stud.ntnu.no>
- Oda Aasen Kjærstad: <odaakj@stud.ntnu.no>
- Sofie Lille Holte Sandvik: <slsandvi@stud.ntnu.no>
