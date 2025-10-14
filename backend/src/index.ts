// backend/src/index.ts

import "reflect-metadata";
import "dotenv/config"; // Load environment variables
import express from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { buildSchema } from "type-graphql";
import { SampleResolver } from "./resolvers/SampleResolver";
import { MovieResolver } from "./resolvers/MovieResolver";
import { UserMovieResolver } from "./resolvers/UserMovieResolver";
import { MoviesByTmdbIdsResolver } from "./resolvers/MoviesByTmdbIdsResolver";
import cors from "cors";
import { json } from "body-parser";
import authRoutes from './routes/authRoutes'; // Correct import path

async function startServer() {
  const app = express();
  
  // Info environment status
  console.info("Environment Configuration:");
  console.info(`  - NODE_ENV: ${process.env.NODE_ENV || "development"}`);
  console.info(
    `  - TMDB API Key: ${process.env.TMDB_API_KEY ? " Set" : " Not set"}`,
  );
  console.info(`  - Port: ${process.env.PORT || 3001}`);
  console.info(`  - JWT Secret: ${process.env.JWT_SECRET ? " Set" : " Using default (not secure!)"}`);
  console.info("");

  // Apply CORS globally for all routes (REST + GraphQL)
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  }));

  // Body parsing middleware for REST endpoints
  app.use(express.json());

  // REST API Routes (before GraphQL)
  app.use('/api/auth', authRoutes);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      services: {
        graphql: 'operational',
        auth: 'operational',
        tmdb: process.env.TMDB_API_KEY ? 'connected' : 'mock-mode'
      }
    });
  });

  // Build GraphQL schema
  const schema = await buildSchema({
    resolvers: [
      SampleResolver, 
      MovieResolver, 
      UserMovieResolver, 
      MoviesByTmdbIdsResolver
    ],
    validate: false,
  });

  // Create Apollo Server
  const server = new ApolloServer({
    schema,
  });

  await server.start();

  // Apply GraphQL middleware
  app.use(
    "/graphql",
    json(), // Body parser specifically for GraphQL
    expressMiddleware(server, {
      context: async ({ req }) => {
        //  add auth context here later
        // For example, extract and verify JWT token from headers
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        // Later, verify the token and add user to context
        // const user = token ? await verifyToken(token) : null;
        
        return { 
          req,
          // user, // Add this later when you implement token verification
        };
      },
    }),
  );

  const PORT = process.env.PORT || 3001;
  
  app.listen(PORT, () => {
    console.info(" Server running on http://localhost:" + PORT);
    console.info(" GraphQL endpoint: http://localhost:" + PORT + "/graphql");
    console.info(" Auth API: http://localhost:" + PORT + "/api/auth");
    console.info(" Health check: http://localhost:" + PORT + "/api/health");
    console.info("");
    
    if (process.env.TMDB_API_KEY) {
      console.info("🎬 Movie API is ready with REAL TMDB data!");
    } else {
      console.info(
        "Movie API is using MOCK data (set TMDB_API_KEY for real data)",
      );
      console.info("");
      console.info("To use real TMDB data:");
      console.info(
        "1. Get an API key from https://www.themoviedb.org/settings/api",
      );
      console.info("2. Create a .env file in the backend folder");
      console.info("3. Add: TMDB_API_KEY=your_api_key_here");
    }
    
    if (!process.env.JWT_SECRET) {
      console.info("");
      console.warn("   WARNING: Using default JWT secret. For production:");
      console.warn("   Add JWT_SECRET=your-secret-key to your .env file");
    }
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
  process.exit(1);
});
