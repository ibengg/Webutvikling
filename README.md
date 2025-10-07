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
- **Database:** SQLite hosted on VM
- **Testing:** Vitest for unit and component tests, automated end-to-end testing planned
- **Quality tools:** ESLint, Prettier
- **Deployment:** Apache web server on NTNU VM

---

## Project Setup

````

### Concurrently

With the help of [concurrently](https://www.npmjs.com/package/concurrently), you can install dependencies and run both the **frontend** and **backend** from the root level of the project.

From the **root folder**, run:

```bash
npm run install
npm run dev
````

`npm install` installs dependencies in both the frontend/ and backend/ folders.

`npm run dev` starts both servers simultaneously.

### Frontend

````bash
git clone <https://git.ntnu.no/IT2810-H25/T04-Project-2.git>
cd frontend
npm install
npm run dev

### Backend

```bash
cd backend
npm install
npm run dev  # Runs on port 3001
````

---

## Formatting

This project uses [Prettier](https://prettier.io/) to ensure consistent code formatting across both the frontend and backend.

### Format code

To automatically format all files in the project, run these commands from the **root folder**:

```bash
npm install
npm run format
```

### Check formatting

To verify that all files are properly formatted (without making changes), run this command from the **root folder**:

```bash
npm run format:check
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
Claude for helping us learn the new concepts we are implementing and debugging different issues.

---

## Group Members

- Iben Gjølberg Gedde: <ibengg@stud.ntnu.no>
- Jørgen Nikolaisen: <jorgnik@stud.ntnu.no>
- Oda Aasen Kjærstad: <odaakj@stud.ntnu.no>
- Sofie Lille Holte Sandvik: <slsandvi@stud.ntnu.no>
