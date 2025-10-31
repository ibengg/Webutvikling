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

export const MOVIES_BY_TMDB_IDS = gql`
  query MoviesByTmdbIds($ids: [Int!]!) {
    moviesByTmdbIds(ids: $ids) {
      id
      title
      release_date
      poster_path
      vote_average
      vote_count
      runtime
      original_language
    }
  }
`;

// User-movie mutations & query
export const ADD_TO_LIST = gql`
  mutation AddToList($tmdbId: Int!, $status: UserMovieStatus!) {
    addToList(tmdbId: $tmdbId, status: $status) {
      tmdbId
      status
      rating
      review
      watchedAt
      createdAt
    }
  }
`;

export const MOVE_TO_WATCHED = gql`
  mutation MoveToWatched($tmdbId: Int!, $watchedAt: String) {
    moveToWatched(tmdbId: $tmdbId, watchedAt: $watchedAt) {
      tmdbId
      status
      watchedAt
      createdAt
    }
  }
`;

export const REMOVE_FROM_LIST = gql`
  mutation RemoveFromList($tmdbId: Int!) {
    removeFromList(tmdbId: $tmdbId)
  }
`;

export const MY_LIST = gql`
  query MyList($status: UserMovieStatus, $limit: Int, $cursor: String) {
    myList(status: $status, limit: $limit, cursor: $cursor) {
      items {
        tmdbId
        status
        rating
        review
        watchedAt
        createdAt
      }
      nextCursor
    }
  }
`;
export const SET_RATING = gql`
  mutation SetRating($tmdbId: Int!, $rating: Int!) {
    setRating(tmdbId: $tmdbId, rating: $rating) {
      tmdbId
      rating
      review
      status
      watchedAt
      createdAt
    }
  }
`;

export const SET_REVIEW = gql`
  mutation SetReview($tmdbId: Int!, $review: String!) {
    setReview(tmdbId: $tmdbId, review: $review) {
      tmdbId
      rating
      review
      status
      watchedAt
      createdAt
    }
  }
`;

export const CLEAR_RATING = gql`
  mutation ClearRating($tmdbId: Int!) {
    clearRating(tmdbId: $tmdbId) {
      tmdbId
      rating
      review
      status
      watchedAt
      createdAt
    }
  }
`;
