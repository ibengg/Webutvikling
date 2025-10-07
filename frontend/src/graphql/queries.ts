// frontend/src/graphql/queries.ts
import { gql } from "@apollo/client";

export const GET_POPULAR_MOVIES = gql`
  query GetPopularMovies($page: Int) {
    popularMovies(page: $page) {
      page
      total_pages
      total_results
      results {
        id
        title
        release_date
        poster_path
        vote_average
      }
    }
  }
`;

export const SEARCH_MOVIES = gql`
  query SearchMovies($query: String!, $page: Int, $year: Int) {
    searchMovies(query: $query, page: $page, year: $year) {
      page
      total_pages
      total_results
      results {
        id
        title
        release_date
        poster_path
        vote_average
      }
    }
  }
`;

export const GET_MOVIE_DETAILS = gql`
  query GetMovieDetails($id: Int!) {
    movieDetails(id: $id) {
      id
      title
      overview
      release_date
      poster_path
      backdrop_path
      vote_average
      vote_count
      runtime
      original_language
      genres {
        id
        name
      }
    }
  }
`;

export const GET_MOVIES_BY_GENRE = gql`
  query GetMoviesByGenre($genreId: Int!, $page: Int) {
    moviesByGenre(genreId: $genreId, page: $page) {
      page
      total_pages
      total_results
      results {
        id
        title
        release_date
        poster_path
        vote_average
      }
    }
  }
`;

export const GET_TOP_RATED_MOVIES = gql`
  query GetTopRatedMovies($page: Int) {
    topRatedMovies(page: $page) {
      page
      total_pages
      total_results
      results {
        id
        title
        release_date
        poster_path
        vote_average
      }
    }
  }
`;

export const DISCOVER_MOVIES = gql`
  query DiscoverMovies(
    $page: Int
    $sortBy: String
    $withGenres: String
    $year: Int
    $voteAverageGte: Float
    $voteAverageLte: Float
  ) {
    discoverMovies(
      page: $page
      sortBy: $sortBy
      withGenres: $withGenres
      year: $year
      voteAverageGte: $voteAverageGte
      voteAverageLte: $voteAverageLte
    ) {
      page
      total_pages
      total_results
      results {
        id
        title
        release_date
        poster_path
        vote_average
      }
    }
  }
`;
