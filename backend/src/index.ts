import 'reflect-metadata';
import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { buildSchema } from 'type-graphql';
import { SampleResolver } from './resolvers/SampleResolver';
import cors from 'cors';
import { json } from 'body-parser';

async function startServer() {
  const app = express();

  const schema = await buildSchema({
    resolvers: [SampleResolver],
    validate: false, // Disable class-validator if you don't use it
  });

  const server = new ApolloServer({
    schema,
  });

  // Important: Start the server before applying middleware
  await server.start();

  // Apply Apollo middleware with express
  app.use(
    '/graphql',
    cors<cors.CorsRequest>(),
    json(),
    expressMiddleware(server, {
      context: async ({ req }) => ({ req }),
    })
  );

  const PORT = process.env.PORT || 3001;
  
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
  });
}

startServer().catch(err => {
  console.error('Error starting server:', err);
});