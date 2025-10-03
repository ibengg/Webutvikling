import { Movie, MovieResponse, MovieDetails } from "../models/Movie";

export interface SearchParams {
  query: string;
  page?: number;
  year?: number;
}

export interface DiscoverParams {
  page?: number;
  sort_by?:
    | "popularity.desc"
    | "popularity.asc"
    | "vote_average.desc"
    | "vote_average.asc"
    | "release_date.desc"
    | "release_date.asc";
  with_genres?: string;
  year?: number;
  vote_average_gte?: number;
  vote_average_lte?: number;
}

export interface IMovieService {
  // Main methods that match TMDB API
  getPopularMovies(page?: number): Promise<MovieResponse>;
  getTopRatedMovies(page?: number): Promise<MovieResponse>;
  getNowPlayingMovies(page?: number): Promise<MovieResponse>;
  getUpcomingMovies(page?: number): Promise<MovieResponse>;
  searchMovies(params: SearchParams): Promise<MovieResponse>;
  getMovieDetails(id: number): Promise<MovieDetails>;
  getMoviesByGenre(genreId: number, page?: number): Promise<MovieResponse>;
  discoverMovies(params: DiscoverParams): Promise<MovieResponse>;
}
