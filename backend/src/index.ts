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
import "reflect-metadata";

async function startServer() {
  const app = express();

  // info environment status
  console.info("Environment Configuration:");
  console.info(`   - NODE_ENV: ${process.env.NODE_ENV || "development"}`);
  console.info(
    `   - TMDB API Key: ${process.env.TMDB_API_KEY ? "✅ Set" : "❌ Not set"}`,
  );
  console.info(`   - Port: ${process.env.PORT || 3001}`);
  console.info("");

  const schema = await buildSchema({
    resolvers: [SampleResolver, MovieResolver, UserMovieResolver, MoviesByTmdbIdsResolver],
    validate: false,
  });

  const server = new ApolloServer({
    schema,
  });

  await server.start();

  app.use(
    "/graphql",
    cors({
      origin: true,
      credentials: true,
    }),
    json(),
    expressMiddleware(server, {
      context: async ({ req }) => ({ req }),
    }),
  );

  const PORT = process.env.PORT || 3001;

  app.listen(PORT, () => {
    console.info("Server running on http://localhost:" + PORT);
    console.info("GraphQL endpoint: http://localhost:" + PORT + "/graphql");

    if (process.env.TMDB_API_KEY) {
      console.info("Movie API is ready with REAL TMDB data!");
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
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
});
