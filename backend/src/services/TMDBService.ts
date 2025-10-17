import axios, { AxiosInstance } from "axios";
import type {
  IMovieService,
  SearchParams,
  DiscoverParams,
} from "./IMovieService";
import { MovieResponse, MovieDetails } from "../models/Movie";

export class TMDBService implements IMovieService {
  private api: AxiosInstance;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.TMDB_API_KEY || "";

    if (!this.apiKey) {
      console.error("⚠️ TMDB_API_KEY is not set in environment variables");
      console.info(
        "Using mock data fallback. Set TMDB_API_KEY in .env file for real data.",
      );
    }

    this.api = axios.create({
      baseURL: process.env.TMDB_BASE_URL || "https://api.themoviedb.org/3",
      timeout: 10000,
      params: {
        api_key: this.apiKey,
      },
    });

    // Add request logging
    this.api.interceptors.request.use((config) => {
      console.info(
        `📡 TMDB API Request: ${config.method?.toUpperCase()} ${config.url}`,
      );
      return config;
    });

    // Add response error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          console.error("❌ TMDB API: Invalid API key");
        } else if (error.response?.status === 429) {
          console.error("❌ TMDB API: Rate limit exceeded");
        } else {
          console.error(`❌ TMDB API Error: ${error.message}`);
        }
        throw error;
      },
    );
  }

  async searchMovies(params: SearchParams): Promise<MovieResponse> {
    try {
      const { data } = await this.api.get("/search/movie", {
        params: {
          query: params.query,
          page: params.page || 1,
          year: params.year,
        },
      });

      // Transform the response to match our GraphQL schema
      return {
        page: data.page,
        total_pages: data.total_pages,
        total_results: data.total_results,
        results: data.results.map(this.transformMovie),
      };
    } catch (error) {
      console.error("Error searching movies:", error);
      // Return empty results on error
      return {
        page: 1,
        total_pages: 0,
        total_results: 0,
        results: [],
      };
    }
  }

  async discoverMovies(params: DiscoverParams): Promise<MovieResponse> {
    try {
      const { data } = await this.api.get("/discover/movie", {
        params: {
          page: params.page || 1,
          sort_by: params.sortBy || "popularity.desc",
          with_genres: params.with_genres,
          year: params.year,
          "vote_average.gte": params.vote_average_gte,
          "vote_average.lte": params.vote_average_lte,
        },
      });

      return {
        page: data.page,
        total_pages: data.total_pages,
        total_results: data.total_results,
        results: data.results.map(this.transformMovie),
      };
    } catch (error) {
      console.error("Error discovering movies:", error);
      return {
        page: 1,
        total_pages: 0,
        total_results: 0,
        results: [],
      };
    }
  }

  async getMovieDetails(id: number): Promise<MovieDetails> {
    try {
      const { data } = await this.api.get(`/movie/${id}`, {
        params: {
          append_to_response: "credits,videos,images",
        },
      });

      return this.transformMovieDetails(data);
    } catch (error) {
      console.error(`Error getting movie details for ID ${id}:`, error);
      // Return a minimal movie object on error
      return {
        id: id,
        title: "Movie Not Found",
        overview: "Unable to load movie details",
        popularity: 0,
        release_date: "",
        poster_path: "",
        backdrop_path: "",
        vote_average: 0,
        vote_count: 0,
        runtime: 0,
        original_language: "en",
        genres: [],
      };
    }
  }

  async getPopularMovies(page: number = 1): Promise<MovieResponse> {
    try {
      const { data } = await this.api.get("/movie/popular", {
        params: { page },
      });

      return {
        page: data.page,
        total_pages: data.total_pages,
        total_results: data.total_results,
        results: data.results.map(this.transformMovie),
      };
    } catch (error) {
      console.error("Error getting popular movies:", error);
      return {
        page: 1,
        total_pages: 0,
        total_results: 0,
        results: [],
      };
    }
  }

  async getTopRatedMovies(page: number = 1): Promise<MovieResponse> {
    try {
      const { data } = await this.api.get("/movie/top_rated", {
        params: { page },
      });

      return {
        page: data.page,
        total_pages: data.total_pages,
        total_results: data.total_results,
        results: data.results.map(this.transformMovie),
      };
    } catch (error) {
      console.error("Error getting top rated movies:", error);
      return {
        page: 1,
        total_pages: 0,
        total_results: 0,
        results: [],
      };
    }
  }

  async getNowPlayingMovies(page: number = 1): Promise<MovieResponse> {
    try {
      const { data } = await this.api.get("/movie/now_playing", {
        params: { page },
      });

      return {
        page: data.page,
        total_pages: data.total_pages,
        total_results: data.total_results,
        results: data.results.map(this.transformMovie),
      };
    } catch (error) {
      console.error("Error getting now playing movies:", error);
      return {
        page: 1,
        total_pages: 0,
        total_results: 0,
        results: [],
      };
    }
  }

  async getUpcomingMovies(page: number = 1): Promise<MovieResponse> {
    try {
      const { data } = await this.api.get("/movie/upcoming", {
        params: { page },
      });

      return {
        page: data.page,
        total_pages: data.total_pages,
        total_results: data.total_results,
        results: data.results.map(this.transformMovie),
      };
    } catch (error) {
      console.error("Error getting upcoming movies:", error);
      return {
        page: 1,
        total_pages: 0,
        total_results: 0,
        results: [],
      };
    }
  }

  async getMoviesByGenre(
    genreId: number,
    page: number = 1,
  ): Promise<MovieResponse> {
    // Use discover endpoint with genre filter
    return this.discoverMovies({
      page,
      with_genres: genreId.toString(),
      sortBy: "popularity.desc",
    });
  }

  // Helper method to transform TMDB movie to our schema
  private transformMovie = (movie: any) => {
    return {
      id: movie.id.toString(),
      title: movie.title,
      overview: movie.overview || "",
      release_date: movie.release_date || "",
      poster_path: movie.poster_path || null,
      backdrop_path: movie.backdrop_path || null,
      vote_average: movie.vote_average || 0,
      vote_count: movie.vote_count || 0,
      popularity: movie.popularity || 0,
      genre_ids: movie.genre_ids || [],
      original_language: movie.original_language || "en",
      original_title: movie.original_title || movie.title,
      adult: movie.adult || false,
      video: movie.video || false,
    };
  };

  // Helper method to transform detailed movie data /

  private transformMovieDetails = (movie: any): MovieDetails => {
    return {
      id: movie.id.toString(),
      title: movie.title,
      popularity: movie.popularity,
      overview: movie.overview || "",
      release_date: movie.release_date || "",
      poster_path: movie.poster_path || null,
      backdrop_path: movie.backdrop_path || null,
      vote_average: movie.vote_average || 0,
      vote_count: movie.vote_count || 0,
      runtime: movie.runtime || 0,
      original_language: movie.original_language || "en",
      genres:
        movie.genres?.map((g: any) => ({
          id: g.id.toString(),
          name: g.name,
        })) || [],
      budget: movie.budget || 0,
      revenue: movie.revenue || 0,
      status: movie.status || "Unknown",
      tagline: movie.tagline || null,
      homepage: movie.homepage || null,
      imdb_id: movie.imdb_id || null,
    };
  };
}
