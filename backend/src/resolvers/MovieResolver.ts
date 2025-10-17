// backend/src/resolvers/MovieResolver.ts
import { Resolver, Query, Arg, Int, Float } from "type-graphql";
import { MovieResponse, MovieDetails } from "../models/Movie";
import { TMDBService } from "../services/TMDBService";
import { MockMovieService } from "../services/MockMovieService";
import { IMovieService } from "../services/IMovieService";

@Resolver()
export class MovieResolver {
  private movieService: IMovieService;

  constructor() {
    // Use TMDB service if API key is available, otherwise fall back to mock
    const useRealAPI =
      process.env.TMDB_API_KEY && process.env.TMDB_API_KEY.length > 0;

    if (useRealAPI) {
      console.info(" Using TMDB API for real movie data");
      this.movieService = new TMDBService();
    } else {
      console.info("Using Mock data (set TMDB_API_KEY in .env for real data)");
      this.movieService = new MockMovieService();
    }
  }

  @Query(() => MovieResponse, { description: "Get popular movies" })
  async popularMovies(
    @Arg("page", () => Int, { nullable: true, defaultValue: 1 }) page: number,
  ): Promise<MovieResponse> {
    return this.movieService.getPopularMovies(page);
  }

  @Query(() => MovieResponse, { description: "Get top rated movies" })
  async topRatedMovies(
    @Arg("page", () => Int, { nullable: true, defaultValue: 1 }) page: number,
  ): Promise<MovieResponse> {
    return this.movieService.getTopRatedMovies(page);
  }

  @Query(() => MovieResponse, { description: "Get now playing movies" })
  async nowPlayingMovies(
    @Arg("page", () => Int, { nullable: true, defaultValue: 1 }) page: number,
  ): Promise<MovieResponse> {
    return this.movieService.getNowPlayingMovies(page);
  }

  @Query(() => MovieResponse, { description: "Get upcoming movies" })
  async upcomingMovies(
    @Arg("page", () => Int, { nullable: true, defaultValue: 1 }) page: number,
  ): Promise<MovieResponse> {
    return this.movieService.getUpcomingMovies(page);
  }

  @Query(() => MovieResponse, { description: "Search for movies" })
  async searchMovies(
    @Arg("query", () => String) query: string,
    @Arg("page", () => Int, { nullable: true, defaultValue: 1 }) page: number,
    @Arg("year", () => Int, { nullable: true }) year?: number,
  ): Promise<MovieResponse> {
    return this.movieService.searchMovies({ query, page, year });
  }

  @Query(() => MovieDetails, { description: "Get movie details by ID" })
  async movieDetails(@Arg("id", () => Int) id: number): Promise<MovieDetails> {
    return this.movieService.getMovieDetails(id);
  }

  @Query(() => MovieResponse, { description: "Get movies by genre" })
  async moviesByGenre(
    @Arg("genreId", () => Int) genreId: number,
    @Arg("page", () => Int, { nullable: true, defaultValue: 1 }) page: number,
  ): Promise<MovieResponse> {
    return this.movieService.getMoviesByGenre(genreId, page);
  }

  @Query(() => MovieResponse, { description: "Discover movies with filters" })
  async discoverMovies(
    @Arg("page", () => Int, { nullable: true, defaultValue: 1 }) page: number,
    @Arg("sortBy", () => String, { nullable: true }) sortBy?: string,
    @Arg("withGenres", () => String, { nullable: true }) withGenres?: string,
    @Arg("year", () => Int, { nullable: true }) year?: number,
    @Arg("voteAverageGte", () => Float, { nullable: true })
    voteAverageGte?: number,
    @Arg("voteAverageLte", () => Float, { nullable: true })
    voteAverageLte?: number,
  ): Promise<MovieResponse> {
    return this.movieService.discoverMovies({
      page,
      sortBy: sortBy as any,
      with_genres: withGenres,
      year,
      vote_average_gte: voteAverageGte,
      vote_average_lte: voteAverageLte,
    });
  }
}
