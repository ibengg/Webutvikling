// frontend/src/test/mockData.ts
import { gql } from "@apollo/client";

// Mock movie data matching your backend
export const mockMovies = [
  {
    id: "1",
    title: "The Shawshank Redemption",
    overview: "Two imprisoned men bond over a number of years...",
    poster_path: "/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    vote_average: 8.7,
    release_date: "1994-09-23",
    popularity: 95.5,
  },
  {
    id: "3",
    title: "Inception",
    overview: "A thief who steals corporate secrets...",
    poster_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    vote_average: 8.4,
    release_date: "2010-07-16",
    popularity: 78.5,
  },
  {
    id: "6",
    title: "Barbie",
    overview: "Barbie and Ken are having the time of their lives...",
    poster_path: "/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg",
    vote_average: 7.2,
    release_date: "2023-07-21",
    popularity: 312.7,
  },
];

// GraphQL Queries for mocking
export const GET_POPULAR_MOVIES = gql`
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
        poster_path
        popularity
      }
    }
  }
`;

export const SEARCH_MOVIES = gql`
  query SearchMovies($query: String!, $page: Int) {
    searchMovies(query: $query, page: $page) {
      page
      total_results
      results {
        id
        title
        overview
        release_date
        poster_path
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
`;

// Mock responses
export const mockPopularMoviesResponse = {
  request: {
    query: GET_POPULAR_MOVIES,
    variables: { page: 1 },
  },
  result: {
    data: {
      popularMovies: {
        page: 1,
        total_results: 3,
        total_pages: 1,
        results: mockMovies.sort((a, b) => b.popularity - a.popularity),
      },
    },
  },
};

export const mockSearchResponse = {
  request: {
    query: SEARCH_MOVIES,
    variables: { query: "Inception", page: 1 },
  },
  result: {
    data: {
      searchMovies: {
        page: 1,
        total_results: 1,
        results: [mockMovies[1]],
      },
    },
  },
};

export const mockMovieDetailsResponse = {
  request: {
    query: GET_MOVIE_DETAILS,
    variables: { id: 1 },
  },
  result: {
    data: {
      movieDetails: {
        id: "1",
        title: "The Shawshank Redemption",
        overview: "Two imprisoned men bond over a number of years...",
        runtime: 142,
        genres: [
          { id: 18, name: "Drama" },
          { id: 80, name: "Crime" },
        ],
        vote_average: 8.7,
        release_date: "1994-09-23",
        budget: 25000000,
        revenue: 28341469,
      },
    },
  },
};

export const mockEmptySearchResponse = {
  request: {
    query: SEARCH_MOVIES,
    variables: { query: "NonExistentMovie", page: 1 },
  },
  result: {
    data: {
      searchMovies: {
        page: 1,
        total_results: 0,
        results: [],
      },
    },
  },
};
