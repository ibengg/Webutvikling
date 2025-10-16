// backend/src/index.ts - Add AuthResolver to resolvers array

import "reflect-metadata";
import "dotenv/config";
import express from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { buildSchema } from "type-graphql";
import { SampleResolver } from "./resolvers/SampleResolver";
import { MovieResolver } from "./resolvers/MovieResolver";
import { UserMovieResolver } from "./resolvers/UserMovieResolver";
import { MoviesByTmdbIdsResolver } from "./resolvers/MoviesByTmdbIdsResolver";
import { AuthResolver } from "./resolvers/AuthResolver"; // ADD THIS
import cors from "cors";
import { json } from "body-parser";
// Remove authRoutes import - we don't need REST anymore
// import authRoutes from './routes/authRoutes';

async function startServer() {
  const app = express();
  
  console.info("Environment Configuration:");
  console.info(`  - NODE_ENV: ${process.env.NODE_ENV || "development"}`);
  console.info(`  - TMDB API Key: ${process.env.TMDB_API_KEY ? "✅ Set" : "❌ Not set"}`);
  console.info(`  - Port: ${process.env.PORT || 3001}`);
  console.info(`  - JWT Secret: ${process.env.JWT_SECRET ? "✅ Set" : "⚠️  Using default (not secure!)"}`);
  console.info("");

  // Apply CORS globally
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  }));

  // Body parsing middleware
  app.use(express.json());

  // REST API Routes - REMOVE THIS SECTION
  // app.use('/api/auth', authRoutes);

  // Health check endpoint (keep this for monitoring)
  app.get('/api/health', (_req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      services: {
        graphql: 'operational',
        tmdb: process.env.TMDB_API_KEY ? 'connected' : 'mock-mode'
      }
    });
  });

  // Build GraphQL schema - ADD AuthResolver HERE
  const schema = await buildSchema({
    resolvers: [
      AuthResolver,  // ADD THIS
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

  // Apply GraphQL middleware with authentication
  app.use(
    "/graphql",
    json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        let user = null;
        
        const authHeader = req.headers.authorization || '';
        
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const token = authHeader.substring(7);
          
          try {
            const jwt = require('jsonwebtoken');
            const { prisma } = require('./db/prisma');
            
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-super-secret-jwt-key') as any;
            
            if (decoded.userId) {
              user = await prisma.user.findUnique({
                where: { id: decoded.userId },
                select: {
                  id: true,
                  email: true,
                  name: true
                }
              });
            }
          } catch (error: any) {
            console.error('[GraphQL] JWT Error:', error.message);
          }
        }
        
        return { 
          req,
          user
        };
      },
    }),
  );

  const PORT = process.env.PORT || 3001;
  
  app.listen(PORT, () => {
    console.info(" Server running on http://localhost:" + PORT);
    console.info(" GraphQL endpoint: http://localhost:" + PORT + "/graphql");
    console.info(" Health check: http://localhost:" + PORT + "/api/health");
    console.info(" Auth is now handled via GraphQL mutations!");
    console.info("");
    
    if (!process.env.JWT_SECRET) {
      console.warn("⚠️  WARNING: Using default JWT secret. For production:");
      console.warn("   Add JWT_SECRET=your-secret-key to your .env file");
    }
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
  process.exit(1);
});
