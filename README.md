# Project 2

## Project Structure

- `/frontend` - React + TypeScript frontend with Vite
- `/backend` - GraphQL backend with Apollo Server

## Development Setup

### Concurrently
With the help of [concurrently](https://www.npmjs.com/package/concurrently), you can install dependencies and run both the **frontend** and **backend** from the root level of the project.

From the **root folder**, run:

```bash
npm run install-all
npm run dev
```

`npm run install-all` installs dependencies in both the frontend/ and backend/ folders.

`npm run dev` starts both servers simultaneously.


### Backend

```bash
cd backend
npm install
npm run dev  # Runs on port 3001


