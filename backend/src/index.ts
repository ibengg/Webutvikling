// backend/src/index.ts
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
import cors from "cors";
import { json } from "body-parser";
import authRoutes from './routes/authRoutes';
import jwt from 'jsonwebtoken';
import { prisma } from './db/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';

async function startServer() {
  const app = express();
  
  console.info("Environment Configuration:");
  console.info(`  - NODE_ENV: ${process.env.NODE_ENV || "development"}`);
  console.info(`  - TMDB API Key: ${process.env.TMDB_API_KEY ? " Set" : " Not set"}`);
  console.info(`  - Port: ${process.env.PORT || 3001}`);
  console.info(`  - JWT Secret: ${process.env.JWT_SECRET ? " Set" : " Using default (not secure!)"}`);
  console.info("");

  // Apply CORS globally
  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  }));

  // Body parsing middleware for REST endpoints
  app.use(express.json());

  // REST API Routes
  app.use('/api/auth', authRoutes);

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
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

  // Apply GraphQL middleware with FIXED authentication
  app.use(
    "/graphql",
    json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        let user = null;
        
        try {
          // Get the authorization header
          const authHeader = req.headers.authorization || '';
          
          console.log('[GraphQL Context] Auth header received:', authHeader ? 'Bearer token present' : 'No auth header');
          
          if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7); // Remove "Bearer " prefix
            
            try {
              // Verify and decode the JWT token
              const decoded = jwt.verify(token, JWT_SECRET) as any;
              console.log('[GraphQL Context] Token decoded, userId:', decoded.userId);
              
              // Get the user from database
              if (decoded.userId) {
                user = await prisma.user.findUnique({
                  where: { id: decoded.userId },
                  select: {
                    id: true,
                    email: true,
                    name: true
                  }
                });
                
                if (user) {
                  console.log('[GraphQL Context] User found:', user.email);
                } else {
                  console.log('[GraphQL Context] User not found in database for id:', decoded.userId);
                }
              }
            } catch (error) {
              if (error instanceof Error) {
                console.error('[GraphQL Context] Token verification failed:', error.message);
              } else {
                console.error('[GraphQL Context] Token verification failed:', error);
              }
            }
          } else {
            console.log('[GraphQL Context] No Bearer token in Authorization header');
          }
        } catch (error) {
          console.error('[GraphQL Context] Error in auth:', error);
        }
        
        // Always return context, with or without user
        const context = { 
          req,
          user
        };
        
        console.log('[GraphQL Context] Final context user:', user ? user.email : 'null');
        
        return context;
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
      console.info(" Movie API is ready with REAL TMDB data!");
    } else {
      console.info(" Movie API is using MOCK data (set TMDB_API_KEY for real data)");
    }
    
    if (!process.env.JWT_SECRET) {
      console.warn("  WARNING: Using default JWT secret. For production:");
      console.warn("   Add JWT_SECRET=your-secret-key to your .env file");
    }
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
  process.exit(1);
});
