# Project 2

## Link to VM:

- http://it2810-04.idi.ntnu.no/project2/

## Project Description

**Movie App** is a full-stack web application that allows users to search, browse, and interact with movies using the TMDB database.

The goal of the project is to create a scalable, accessible, and maintainable application with:

- Frontend in **React + TypeScript**
- Backend in **Node.js + GraphQL**
- A **PostgreSQL database** hosted on the group’s virtual machine

## Core functionality

- Search for movie
- List-based presentation of results with infinite scroll
- Movie detail view
- Sorting and filtering of results
- Persistent user-generated data (ratings, reviews, watchlist)
- Efficient and sustainable web design choices

## Technology Stack

- **Frontend:** React + TypeScript, Vite, CSS
- **State Management:** Apollo Client (GraphQL cache + state)
- **Backend:** Node.js + GraphQL
- **Database:** PostgreSQL hosted on VM
- **ORM:** Prisma
- **Testing:** Vitest for unit and component tests, automated end-to-end testing planned
- **Quality tools:** ESLint, Prettier
- **Deployment:** Apache web server on NTNU VM

## Project Setup and Database Connection Tutorial

Navigate to [setup.md](setup.md) for a step-by-step project setup guide, and to [db_setup.md](db_setup.md) for a database connection turtorial.

## Development Process

- **Git & branching**: Each feature was developed in separate branches linked to GitLab issues.
- **Commits and merges**: Commits were tied to issues for traceability; merges were done via pull requests.
- **Code review**: At least one group member reviewed each pull request before merging.
- **Issues** were systematically used to plan, assign, and track tasks.
- **Documentation:** Each phase documented in `/documentation`

## Use of AI

The AI tools we used were:

- **Claude** for helping us learn the new concepts we are implementing and debugging different issues.
- **GithubCopilot** for debugging and learning new concepts.
- **ChatGPT (OpenAI)** for translating the installation process from MacOS to Linux and Windows.

## Group Members

- Iben Gjølberg Gedde: <ibengg@stud.ntnu.no>
- Jørgen Nikolaisen: <jorgnik@stud.ntnu.no>
- Oda Aasen Kjærstad: <odaakj@stud.ntnu.no>
- Sofie Lille Holte Sandvik: <slsandvi@stud.ntnu.no>
