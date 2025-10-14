// frontend/src/hooks/useMovies.ts
import { useQuery, useLazyQuery, useMutation } from "@apollo/client/react";
import {
  GET_POPULAR_MOVIES,
  GET_MOVIES_BY_GENRE,
  SEARCH_MOVIES,
  GET_MOVIE_DETAILS,
  DISCOVER_MOVIES,
  MOVIES_BY_TMDB_IDS,
  ADD_TO_LIST,
  MOVE_TO_WATCHED,
  REMOVE_FROM_LIST
} from "../graphql/queries";
import React, { useCallback } from "react";

// Types
export interface Movie {
  id: string;
  title: string;
  release_date: string;
  poster_path: string;
  vote_average: number;
}

export interface MovieResponse {
  page: number;
  total_pages: number;
  total_results: number;
  results: Movie[];
}

export interface MovieDetails extends Movie {
  overview: string;
  backdrop_path: string;
  vote_count: number;
  runtime: number;
  original_language: string;
  genres: Array<{ id: string; name: string }>;
}

// Hook for popular movies
export function usePopularMovies(page: number = 1) {
  const { data, loading, error, refetch } = useQuery<{
    popularMovies: MovieResponse;
  }>(GET_POPULAR_MOVIES, {
    variables: { page },
  });

  const movies = React.useMemo(() => {
    return data?.popularMovies?.results || [];
  }, [data]);

  return {
    movies, // Use the memoized array
    loading,
    error,
    refetch,
    totalPages: data?.popularMovies?.total_pages || 0,
  };
}

// Hook for searching movies
export function useSearchMovies() {
  const [searchMoviesQuery, { data, loading, error }] = useLazyQuery<{
    searchMovies: MovieResponse;
  }>(SEARCH_MOVIES);

  const movies = React.useMemo(() => {
    return data?.searchMovies?.results || [];
  }, [data]); // Only recalculate when 'data' changes

  const search = (query: string, page: number = 1, year?: number) => {
    if (query.trim()) {
      searchMoviesQuery({
        variables: {
          query,
          page,
          year,
        },
      });
    }
  };

  return {
    search,
    movies, // Use the memoized array
    loading,
    error,
    totalPages: data?.searchMovies?.total_pages || 0,
  };
}

// Hook for movies by genre
export function useMoviesByGenre() {
  const [getMoviesByGenre, { data, loading, error }] = useLazyQuery<{
    moviesByGenre: MovieResponse;
  }>(GET_MOVIES_BY_GENRE);

  const movies = React.useMemo(() => {
    return data?.moviesByGenre?.results || [];
  }, [data]);

  const fetchByGenre = (genreId: number, page: number = 1) => {
    getMoviesByGenre({
      variables: {
        genreId, // The genreId parameter
        page, // The page parameter (defaults to 1)
      },
    });
  };

  return {
    fetchByGenre,
    movies,
    loading,
    error,
    totalPages: data?.moviesByGenre?.total_pages || 0,
  };
}

// Hook for discovering movies (optional, for advanced filtering)
export function useDiscoverMovies() {
  const [discoverMovies, { data, loading, error }] = useLazyQuery<{
    discoverMovies: MovieResponse;
  }>(DISCOVER_MOVIES);

  const discover = (params: {
    page?: number;
    sortBy?: string;
    withGenres?: string;
    year?: number;
    voteAverageGte?: number;
    voteAverageLte?: number;
  }) => {
    discoverMovies({ variables: params });
  };

  return {
    discover,
    movies: data?.discoverMovies?.results || [],
    loading,
    error,
    totalPages: data?.discoverMovies?.total_pages || 0,
  };
}

// Hook for movie details
export function useMovieDetails() {
  const [getDetails, { loading }] = useLazyQuery<{
    movieDetails: MovieDetails;
  }>(GET_MOVIE_DETAILS);

  const loadMovieDetailsHook = useCallback(
    async (id: string | number) => {
      const numericId = typeof id === "string" ? parseInt(id, 10) : id;
      const { data } = await getDetails({
        variables: { id: numericId },
      });

      // ... (rest of your existing logic for mapping and returning details) ...
      if (data?.movieDetails) {
        const movie = data.movieDetails;
        return {
          id: movie.id.toString(),
          title: movie.title,
          year: new Date(movie.release_date).getFullYear(),
          cover: movie.poster_path,
          description: movie.overview,
          genres: movie.genres?.map((g) => g.name).filter(Boolean) || [],
          language: movie.original_language,
          runtimeMin: movie.runtime,
          releaseDate: movie.release_date,
          globalRating: movie.vote_average,
          ratingCount: movie.vote_count,
        };
      }
      return null;
    },
    [getDetails],
  ); // Dependency: getDetails (provided by useLazyQuery, which is stable)

  return {
    loadMovieDetails: loadMovieDetailsHook, // Return the stabilized function
    loading,
  };
}

// Hook for user movie actions (add to list, mark as watched, remove)
export function useUserMovieActions() {
  const [addToList] = useMutation(ADD_TO_LIST);
  const [moveToWatched] = useMutation(MOVE_TO_WATCHED);
  const [removeFromList] = useMutation(REMOVE_FROM_LIST);

  return {
    markWatched: async (tmdbId: number) => {
      await addToList({ variables: { tmdbId, status: "WATCHED" } });
      await moveToWatched({ variables: { tmdbId } });
    },
    addWishlist: (tmdbId: number) => addToList({ variables: { tmdbId, status: "WISHLIST" } }),
    remove: (tmdbId: number) => removeFromList({ variables: { tmdbId } }),
  };
}

type MoviesByIdsResp = { moviesByTmdbIds: Movie[] };

// Hook to get movies by an array of TMDb IDs
export function useMoviesByIds() {
  const [exec, { data, loading, error }] = useLazyQuery<MoviesByIdsResp>(
    MOVIES_BY_TMDB_IDS,
    {
      fetchPolicy: "cache-and-network",
      nextFetchPolicy: "cache-first",
    }
  );

  const fetchByIds = useCallback(
    (ids: number[]) => {
      const unique = Array.from(new Set(ids)).filter((n) => Number.isInteger(n) && n > 0);
      if (unique.length === 0) return;
      exec({ variables: { ids: unique } });
    },
    [exec]
  );
  const movies = React.useMemo(() => data?.moviesByTmdbIds ?? [], [data]);

  return { fetchByIds, movies, loading, error };
}
