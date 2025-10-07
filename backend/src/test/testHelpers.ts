// backend/src/test/testHelpers.ts
import { buildSchema } from 'type-graphql';
import { GraphQLSchema } from 'graphql';
import { graphql } from 'graphql';
import { MovieResolver } from '../resolvers/MovieResolver';
import { SampleResolver } from '../resolvers/SampleResolver';
import { expect } from 'vitest';
import { Movie } from '../models/Movie';

// Build test schema
export async function createTestSchema(): Promise<GraphQLSchema> {
  return await buildSchema({
    resolvers: [MovieResolver, SampleResolver],
    validate: false, // Disable validation for testing
    authChecker: () => true, // Allow all queries in tests
  });
}

// Execute GraphQL query helper
export async function executeGraphQLQuery(
  schema: GraphQLSchema,
  query: string,
  variables?: any,
  context?: any,
) {
  const result = await graphql({
    schema,
    source: query,
    variableValues: variables,
    contextValue: context || {},
  });

  return result;
}

// Create mock context for authenticated requests
export function createMockContext(
  userId?: string,
  isAuthenticated: boolean = true,
) {
  return {
    userId: userId || "test-user-id",
    isAuthenticated,
    req: {
      headers: {
        authorization: isAuthenticated ? "Bearer mock-token" : undefined,
      },
    },
  };
}

// Query builder helpers
export const queries = {
  popularMovies: (_page: number = 1) => `
    query GetPopularMovies($page: Int) {
      popularMovies(page: $page) {
        page
        total_results
        total_pages
        results {
          id
          title
          overview
          vote_average
          release_date
          popularity
        }
      }
    }
  `,
  
  topRatedMovies: (_page: number = 1) => `
    query GetTopRatedMovies($page: Int) {
      topRatedMovies(page: $page) {
        page
        total_results
        results {
          id
          title
          vote_average
        }
      }
    }
  `,

  searchMovies: () => `
    query SearchMovies($query: String!, $page: Int, $year: Int) {
      searchMovies(query: $query, page: $page, year: $year) {
        page
        total_results
        results {
          id
          title
          overview
          release_date
        }
      }
    }
  `,

  movieDetails: () => `
    query GetMovieDetails($id: Int!) {
      movieDetails(id: $id) {
        id
        title
        overview
        runtime
        genres {
          id
          name
        }
        vote_average
        release_date
        budget
        revenue
      }
    }
  `,

  moviesByGenre: () => `
    query GetMoviesByGenre($genreId: Int!, $page: Int) {
      moviesByGenre(genreId: $genreId, page: $page) {
        page
        results {
          id
          title
          genre_ids
        }
      }
    }
  `,

  discoverMovies: () => `
    query DiscoverMovies(
      $page: Int, 
      $sortBy: String, 
      $year: Int, 
      $voteAverageGte: Float
    ) {
      discoverMovies(
        page: $page, 
        sortBy: $sortBy, 
        year: $year, 
        voteAverageGte: $voteAverageGte
      ) {
        page
        results {
          id
          title
          vote_average
          release_date
        }
      }
    }
  `,
};

// Assertion helpers
export function assertMovieStructure(movie: Movie) {
  expect(movie).toHaveProperty('id');
  expect(movie).toHaveProperty('title');
  expect(movie).toHaveProperty('overview');
  expect(movie).toHaveProperty('vote_average');
  expect(movie).toHaveProperty('release_date');
}

export function assertPaginationStructure(response: any) {
  expect(response).toHaveProperty("page");
  expect(response).toHaveProperty("total_results");
  expect(response).toHaveProperty("results");
  expect(Array.isArray(response.results)).toBe(true);
}
