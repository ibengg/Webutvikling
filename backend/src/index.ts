// src/index.ts
import 'reflect-metadata';
import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { buildSchema } from 'type-graphql';
import { SampleResolver } from './resolvers/SampleResolver';
import { MovieResolver } from './resolvers/MovieResolver';
import cors from 'cors';
import { json } from 'body-parser';

async function startServer() {
  const app = express();

  const schema = await buildSchema({
    resolvers: [
      SampleResolver,
      MovieResolver
    ],
    validate: false,
  });

  const server = new ApolloServer({
    schema,
  });

  await server.start();

  app.use(
    '/graphql',
    cors({
      origin: true,
      credentials: true
    }),
    json(),
    expressMiddleware(server, {
      context: async ({ req }) => ({ req }),
    })
  );

  const PORT = process.env.PORT || 3001;
  
  app.listen(PORT, () => {
    console.info(`🚀 Server running on http://localhost:${PORT}`);
    console.info(`📊 GraphQL endpoint: http://localhost:${PORT}/graphql`);
    console.info(`🎬 Movie API is ready with mock data!`);
  });
}

startServer().catch(err => {
  console.error('Error starting server:', err);
});