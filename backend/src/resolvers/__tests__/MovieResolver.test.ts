import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { GraphQLSchema } from 'graphql';
import { DiscoverMoviesResponse, GraphQLQueryResult, MovieDetailsResponse, MoviesByGenreResponse, MovieType, NowPlayingMoviesResponse, PopularMoviesResponse, SearchMoviesResponse, TopRatedMoviesResponse, UpcomingMoviesResponse } from '../../test/testTypes';
import { MockMovieService } from '../../services/MockMovieService';
import { 
  createTestSchema, 
  executeGraphQLQuery, 
  queries, 
  assertMovieStructure,
  assertPaginationStructure,
} from '../../test/testHelpers';


describe('MovieResolver', () => {
  let schema: GraphQLSchema;
  let mockService: MockMovieService;

  beforeAll(async () => {
    schema = await createTestSchema();
    mockService = new MockMovieService();
  });

  afterAll(() => {
    vi.clearAllMocks();
  });

  describe('Query: popularMovies', () => {
    it('should return popular movies sorted by popularity', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.popularMovies(),
        { page: 1 }
      ) as GraphQLQueryResult<PopularMoviesResponse>;

      expect(result.errors).toBeUndefined();
      expect(result.data).toBeDefined();
      expect(result.data?.popularMovies).toBeDefined();
      
      const response = result.data!.popularMovies;
      assertPaginationStructure(response);
      
      // Check sorting - first movie should have highest popularity
      expect(response.results.length).toBeGreaterThan(0);
      
      // Verify first movie is Barbie (highest popularity: 312.7)
      expect(response.results[0].title).toBe("Barbie");
      
      // Check descending popularity order
      const popularities = response.results.map((m: any) => m.popularity);
      for (let i = 0; i < popularities.length - 1; i++) {
        expect(popularities[i]).toBeGreaterThanOrEqual(popularities[i + 1]);
      }
    });

    it('should handle pagination correctly', async () => {
      const page1 = await executeGraphQLQuery(
        schema,
        queries.popularMovies(),
        { page: 1 }
      ) as GraphQLQueryResult<PopularMoviesResponse>
      
      const page2 = await executeGraphQLQuery(
        schema,
        queries.popularMovies(),
        { page: 2 }
      ) as GraphQLQueryResult<PopularMoviesResponse>

      expect(page1.data?.popularMovies.page).toBe(1);
      expect(page2.data?.popularMovies.page).toBe(2);
      
      // Since we have only 8 movies, page 2 should be empty
      const page1Count = page1.data?.popularMovies.results.length;
      const page2Count = page2.data?.popularMovies.results.length;
      
      expect(page1Count).toBe(8); // All 8 movies on page 1
      expect(page2Count).toBe(0); // No movies on page 2
    });

    it('should return correct total_results and total_pages', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.popularMovies(),
        { page: 1 }
      ) as GraphQLQueryResult<PopularMoviesResponse>

      const response = result.data?.popularMovies;
      expect(response!.total_results).toBe(8); // Total mock movies
      expect(response!.total_pages).toBe(1); // With 8 movies and pageSize 20
    });
  });

  describe('Query: topRatedMovies', () => {
    it('should return movies sorted by rating in descending order', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.topRatedMovies(),
        { page: 1 }
      ) as GraphQLQueryResult<TopRatedMoviesResponse>

      expect(result.errors).toBeUndefined();
      const response = result.data?.topRatedMovies;
      
      expect(response).toBeDefined();
      expect(response!.results.length).toBe(8);
      
      // The Shawshank Redemption and The Godfather both have 8.7
      const topRated = response!.results[0];
      expect(topRated.vote_average).toBe(8.7);
      
      // Check that movies are sorted by vote_average
      for (let i = 0; i < response!.results.length - 1; i++) {
        expect(response!.results[i].vote_average).toBeGreaterThanOrEqual(
          response!.results[i + 1].vote_average
        );
      }
    });
  });

  describe('Query: searchMovies', () => {
    it('should find movies matching the search query in title', async () => {
      const searchQuery = 'Inception';
      const result = await executeGraphQLQuery(
        schema,
        queries.searchMovies(),
        { query: searchQuery, page: 1 }
      ) as GraphQLQueryResult<SearchMoviesResponse>

      expect(result.errors).toBeUndefined();
      const response = result.data?.searchMovies;
      
      expect(response).toBeDefined();
      expect(response!.results.length).toBe(1);
      expect(response!.results[0].title).toBe("Inception");
    });

    it('should find movies matching the search query in overview', async () => {
      const searchQuery = 'imprisoned';
      const result = await executeGraphQLQuery(
        schema,
        queries.searchMovies(),
        { query: searchQuery, page: 1 }
      ) as GraphQLQueryResult<SearchMoviesResponse>

      expect(result.errors).toBeUndefined();
      const response = result.data?.searchMovies;
      
      expect(response).toBeDefined();
      expect(response!.results.length).toBeGreaterThan(0);
      
      // The Shawshank Redemption has "imprisoned" in overview
      const hasMatch = response!.results.some((movie: any) => 
        movie.overview.toLowerCase().includes('imprisoned')
      );
      expect(hasMatch).toBe(true);
    });

    it('should filter by year when provided', async () => {
      const year = 2023;
      const result = await executeGraphQLQuery(
        schema,
        queries.searchMovies(),
        { query: '', page: 1, year }
      ) as GraphQLQueryResult<SearchMoviesResponse>

      expect(result.errors).toBeUndefined();
      const response = result.data?.searchMovies;
      
      // Should find Oppenheimer and Barbie (both 2023)
      expect(response!.results.length).toBe(2);
      response!.results.forEach((movie: any) => {
        const movieYear = new Date(movie.release_date).getFullYear();
        expect(movieYear).toBe(year);
      });
    });

    it('should return empty results for non-matching queries', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.searchMovies(),
        { query: 'NonExistentMovie12345' }
      ) as GraphQLQueryResult<SearchMoviesResponse>

      expect(result.errors).toBeUndefined();
      const response = result.data?.searchMovies;
      
      expect(response).toBeDefined();
      expect(response!.results).toEqual([]);
      expect(response!.total_results).toBe(0);
    });

    it('should be case insensitive', async () => {
      const upperResult = await executeGraphQLQuery(
        schema,
        queries.searchMovies(),
        { query: 'GODFATHER' }
      )as GraphQLQueryResult<SearchMoviesResponse>

      const lowerResult = await executeGraphQLQuery(
        schema,
        queries.searchMovies(),
        { query: 'godfather' }
      )as GraphQLQueryResult<SearchMoviesResponse>

      expect(upperResult.data?.searchMovies.results.length).toBe(
        lowerResult.data?.searchMovies.results.length
      );
    });
  });

  describe('Query: movieDetails', () => {
    it('should return detailed information for a specific movie', async () => {
        const movieId = 1;
        const result = await executeGraphQLQuery(
          schema,
          queries.movieDetails(),
          { id: movieId }
        ) as GraphQLQueryResult<MovieDetailsResponse>;
      
        expect(result.errors).toBeUndefined();
        const movie = result.data!.movieDetails;
        
        expect(movie).toBeDefined();
        // FIX: GraphQL returns ID as string
        expect(movie!.id).toBe(movieId.toString()); // Convert to string
        expect(movie!.title).toBe("The Shawshank Redemption");
        expect(movie!.runtime).toBe(142);
        expect(movie!.genres).toBeDefined();
        expect(Array.isArray(movie!.genres)).toBe(true);
        expect(movie!.genres!.length).toBe(2);
        expect(movie!.budget).toBe(25000000);
        expect(movie!.revenue).toBe(28341469);
      });
      

    it('should return error for non-existent movie ID', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.movieDetails(),
        { id: 99999 }
      )as GraphQLQueryResult<MovieDetailsResponse>

      expect(result.errors).toBeDefined();
     // expect(result.errors[0].message).toContain('not found');
    });
  });

  describe('Query: moviesByGenre', () => {
    it('should return movies filtered by genre', async () => {
      const genreId = 18; // Drama
      const result = await executeGraphQLQuery(
        schema,
        queries.moviesByGenre(),
        { genreId, page: 1 }
      ) as GraphQLQueryResult<MoviesByGenreResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.moviesByGenre;
      
      expect(response).toBeDefined();
      // Should find multiple drama movies
      expect(response!.results.length).toBeGreaterThan(0);
      
      // Check that all movies have the specified genre
      response!.results.forEach((movie: any) => {
        expect(movie.genre_ids).toContain(genreId);
      });
    });

    it('should return movies with action genre', async () => {
      const genreId = 28; // Action
      const result = await executeGraphQLQuery(
        schema,
        queries.moviesByGenre(),
        { genreId, page: 1 }
      ) as GraphQLQueryResult<MoviesByGenreResponse>;

      const response = result.data?.moviesByGenre;
      
      // Should find Inception and The Dark Knight
      expect(response!.results.length).toBeGreaterThan(0);
      const actionMovies = response!.results.map((m: any) => m.title);
      expect(actionMovies).toContain("Inception");
      expect(actionMovies).toContain("The Dark Knight");
    });

    it('should return empty results for invalid genre ID', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.moviesByGenre(),
        { genreId: 99999, page: 1 }
      ) as GraphQLQueryResult<MoviesByGenreResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.moviesByGenre;
      
      expect(response).toBeDefined();
      expect(response!.results).toEqual([]);
    });
  });

  describe('Query: discoverMovies', () => {
    it('should filter movies by minimum vote average', async () => {
      const minRating = 8.5;
      const result = await executeGraphQLQuery(
        schema,
        queries.discoverMovies(),
        { 
          page: 1, 
          voteAverageGte: minRating 
        }
      ) as GraphQLQueryResult<DiscoverMoviesResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.discoverMovies;
      
      expect(response).toBeDefined();
      // Should find The Shawshank Redemption (8.7), The Godfather (8.7), 
      // Pulp Fiction (8.5), The Dark Knight (8.5)
      expect(response!.results.length).toBeGreaterThan(0);
      
      response!.results.forEach((movie: any) => {
        expect(movie.vote_average).toBeGreaterThanOrEqual(minRating);
      });
    });

    it('should sort movies by release date descending', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.discoverMovies(),
        { 
          page: 1, 
          sortBy: 'release_date.desc' 
        }
      ) as GraphQLQueryResult<DiscoverMoviesResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.discoverMovies;
      
      expect(response).toBeDefined();
      
      // First movies should be from 2023
      expect(response!.results[0].release_date).toContain('2023');
      
      // Check proper date sorting
      for (let i = 0; i < response!.results.length - 1; i++) {
        const date1 = new Date(response!.results[i].release_date);
        const date2 = new Date(response!.results[i + 1].release_date);
        expect(date1.getTime()).toBeGreaterThanOrEqual(date2.getTime());
      }
    });

    it('should filter movies by year', async () => {
      const targetYear = 2023;
      const result = await executeGraphQLQuery(
        schema,
        queries.discoverMovies(),
        { 
          page: 1, 
          year: targetYear 
        }
      ) as GraphQLQueryResult<DiscoverMoviesResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.discoverMovies;
      
      expect(response).toBeDefined();
      expect(response!.results.length).toBe(2); // Oppenheimer and Barbie
      
      response!.results.forEach((movie: any) => {
        const movieYear = new Date(movie.release_date).getFullYear();
        expect(movieYear).toBe(targetYear);
      });
    });

    it('should combine multiple filters correctly', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.discoverMovies(),
        { 
          page: 1, 
          voteAverageGte: 8.0,
          sortBy: 'vote_average.desc'
        }
      ) as GraphQLQueryResult<DiscoverMoviesResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.discoverMovies;
      
      // All movies should have rating >= 8.0
      response!.results.forEach((movie: any) => {
        expect(movie.vote_average).toBeGreaterThanOrEqual(8.0);
      });
      
      // Should be sorted by rating
      for (let i = 0; i < response!.results.length - 1; i++) {
        expect(response!.results[i].vote_average).toBeGreaterThanOrEqual(
          response!.results[i + 1].vote_average
        );
      }
    });
  });

  describe('Query: nowPlayingMovies', () => {
    it('should return recent movies from 2023', async () => {
      const result = await executeGraphQLQuery(
        schema,
        `query {
          nowPlayingMovies(page: 1) {
            page
            results {
              id
              title
              release_date
            }
          }
        }`,
        { page: 1 }
      ) as GraphQLQueryResult<NowPlayingMoviesResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.nowPlayingMovies;
      
      expect(response).toBeDefined();
      expect(response!.results.length).toBe(2); // Oppenheimer and Barbie
      
      response!.results.forEach((movie: any) => {
        const year = new Date(movie.release_date).getFullYear();
        expect(year).toBe(2023);
      });
    });
  });

  describe('Query: upcomingMovies', () => {
    it('should return upcoming movies (mocked as 2023 movies)', async () => {
      const result = await executeGraphQLQuery(
        schema,
        `query {
          upcomingMovies(page: 1) {
            page
            results {
              id
              title
              release_date
            }
          }
        }`,
        { page: 1 }
      ) as GraphQLQueryResult<UpcomingMoviesResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.upcomingMovies;
      
      expect(response).toBeDefined();
      expect(response!.results.length).toBe(2);
      
      const titles = response!.results.map((m: any) => m.title);
      expect(titles).toContain("Oppenheimer");
      expect(titles).toContain("Barbie");
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle page beyond available data', async () => {
      const result = await executeGraphQLQuery(
        schema,
        queries.popularMovies(),
        { page: 10 }
      ) as GraphQLQueryResult<PopularMoviesResponse>;

      expect(result.errors).toBeUndefined();
      const response = result.data?.popularMovies;
      expect(response!.page).toBe(10);
      expect(response!.results).toEqual([]); // Empty results for out-of-range page
      expect(response!.total_results).toBe(8); // But total should still be correct
    });

    it('should validate movie structure in results', async () => {
        const result = await executeGraphQLQuery(
          schema,
          queries.popularMovies(),
          { page: 1 }
        ) as GraphQLQueryResult<PopularMoviesResponse>;
      
        const movies = result.data?.popularMovies.results;
        expect(movies!.length).toBe(8);
        
        movies!.forEach((movie: any) => {
          assertMovieStructure(movie);
          // FIX: GraphQL returns ID as string, not number
          expect(typeof movie.id).toBe('string'); // Change from 'number' to 'string'
          expect(typeof movie.title).toBe('string');
          expect(typeof movie.vote_average).toBe('number');
          expect(movie.vote_average).toBeGreaterThanOrEqual(0);
          expect(movie.vote_average).toBeLessThanOrEqual(10);
        });
    });
  });
});