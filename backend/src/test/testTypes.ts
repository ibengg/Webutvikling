
// GraphQL Response Types
export interface MovieType {
    id: number;
    title: string;
    overview: string;
    poster_path?: string;
    backdrop_path?: string;
    vote_average: number;
    vote_count: number;
    release_date: string;
    popularity: number;
    view_age?: number;
    original_language?: string;
    original_title?: string;
    genre_ids?: number[];
  }
  
  export interface MovieDetailsType extends MovieType {
    genres?: Array<{
      id: number;
      name: string;
    }>;
    runtime?: number;
    status?: string;
    tagline?: string;
    budget?: number;
    revenue?: number;
    homepage?: string;
    imdb_id?: string;
  }
  
  export interface MovieResponseType {
    page: number;
    total_results: number;
    total_pages: number;
    results: MovieType[];
  }
  
  // Query Response Types
  export interface PopularMoviesResponse {
    popularMovies: MovieResponseType;
  }
  
  export interface TopRatedMoviesResponse {
    topRatedMovies: MovieResponseType;
  }
  
  export interface SearchMoviesResponse {
    searchMovies: MovieResponseType;
  }
  
  export interface MovieDetailsResponse {
    movieDetails: MovieDetailsType;
  }
  
  export interface MoviesByGenreResponse {
    moviesByGenre: MovieResponseType;
  }
  
  export interface DiscoverMoviesResponse {
    discoverMovies: MovieResponseType;
  }
  
  export interface NowPlayingMoviesResponse {
    nowPlayingMovies: MovieResponseType;
  }
  
  export interface UpcomingMoviesResponse {
    upcomingMovies: MovieResponseType;
  }
  
  // GraphQL Query Result Type
  export interface GraphQLQueryResult<T = any> {
    data?: T;
    errors?: Array<{
      message: string;
      locations?: Array<{
        line: number;
        column: number;
      }>;
      path?: Array<string | number>;
    }>;
  }