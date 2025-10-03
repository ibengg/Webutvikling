// src/services/MockMovieService.ts
import { IMovieService, SearchParams, DiscoverParams } from "./IMovieService";
import { Movie, MovieResponse, MovieDetails, Genre } from "../models/Movie";

export class MockMovieService implements IMovieService {
  private mockMovies: MovieDetails[] = [
    {
      id: 1,
      title: "The Shawshank Redemption",
      overview:
        "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
      poster_path: "/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
      backdrop_path: "/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg",
      vote_average: 8.7,
      vote_count: 25000,
      release_date: "1994-09-23",
      popularity: 95.5,
      view_age: 15,
      original_language: "en",
      original_title: "The Shawshank Redemption",
      genre_ids: [18, 80],
      genres: [
        { id: 18, name: "Drama" },
        { id: 80, name: "Crime" },
      ],
      runtime: 142,
      status: "Released",
      tagline: "Fear can hold you prisoner. Hope can set you free.",
      budget: 25000000,
      revenue: 28341469,
      homepage: "",
      imdb_id: "tt0111161",
    },
    {
      id: 2,
      title: "The Godfather",
      overview:
        "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
      poster_path: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
      backdrop_path: "/rSPw7tgCH9c6NqICZef4kZjFOQ5.jpg",
      vote_average: 8.7,
      vote_count: 19000,
      release_date: "1972-03-24",
      popularity: 89.3,
      view_age: 18,
      original_language: "en",
      original_title: "The Godfather",
      genre_ids: [18, 80],
      genres: [
        { id: 18, name: "Drama" },
        { id: 80, name: "Crime" },
      ],
      runtime: 175,
      status: "Released",
      tagline: "An offer you can't refuse.",
      budget: 6000000,
      revenue: 245066411,
      homepage: "",
      imdb_id: "tt0068646",
    },
    {
      id: 3,
      title: "Inception",
      overview:
        "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
      poster_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
      backdrop_path: "/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
      vote_average: 8.4,
      vote_count: 34000,
      release_date: "2010-07-16",
      popularity: 78.5,
      view_age: 13,
      original_language: "en",
      original_title: "Inception",
      genre_ids: [28, 878, 12],
      genres: [
        { id: 28, name: "Action" },
        { id: 878, name: "Science Fiction" },
        { id: 12, name: "Adventure" },
      ],
      runtime: 148,
      status: "Released",
      tagline: "Your mind is the scene of the crime.",
      budget: 160000000,
      revenue: 825532764,
      homepage: "http://inceptionmovie.warnerbros.com/",
      imdb_id: "tt1375666",
    },
    {
      id: 4,
      title: "Pulp Fiction",
      overview:
        "The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.",
      poster_path: "/fIE3lAGcZDV1G6XM5KmuWnNsPp1.jpg",
      backdrop_path: "/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg",
      vote_average: 8.5,
      vote_count: 26000,
      release_date: "1994-10-14",
      popularity: 71.2,
      view_age: 18,
      original_language: "en",
      original_title: "Pulp Fiction",
      genre_ids: [80, 53],
      genres: [
        { id: 80, name: "Crime" },
        { id: 53, name: "Thriller" },
      ],
      runtime: 154,
      status: "Released",
      tagline: "You won't know the facts until you've seen the fiction.",
      budget: 8500000,
      revenue: 213928762,
      homepage: "",
      imdb_id: "tt0110912",
    },
    {
      id: 5,
      title: "Oppenheimer",
      overview:
        "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
      poster_path: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
      backdrop_path: "/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
      vote_average: 8.1,
      vote_count: 8000,
      release_date: "2023-07-21",
      popularity: 285.3,
      view_age: 15,
      original_language: "en",
      original_title: "Oppenheimer",
      genre_ids: [18, 36],
      genres: [
        { id: 18, name: "Drama" },
        { id: 36, name: "History" },
      ],
      runtime: 180,
      status: "Released",
      tagline: "The world forever changes.",
      budget: 100000000,
      revenue: 950000000,
      homepage: "https://www.oppenheimermovie.com",
      imdb_id: "tt15398776",
    },
    {
      id: 6,
      title: "Barbie",
      overview:
        "Barbie and Ken are having the time of their lives in the colorful and seemingly perfect world of Barbie Land. However, when they get a chance to go to the real world, they soon discover the joys and perils of living among humans.",
      poster_path: "/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg",
      backdrop_path: "/nHf61UzkfFno5X1ofIhugCPus2R.jpg",
      vote_average: 7.2,
      vote_count: 7500,
      release_date: "2023-07-21",
      popularity: 312.7,
      view_age: 13,
      original_language: "en",
      original_title: "Barbie",
      genre_ids: [35, 12, 14],
      genres: [
        { id: 35, name: "Comedy" },
        { id: 12, name: "Adventure" },
        { id: 14, name: "Fantasy" },
      ],
      runtime: 114,
      status: "Released",
      tagline: "She's everything. He's just Ken.",
      budget: 145000000,
      revenue: 1440000000,
      homepage: "https://www.barbiethemovie.com",
      imdb_id: "tt1517268",
    },
    {
      id: 7,
      title: "The Dark Knight",
      overview:
        "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
      poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
      backdrop_path: "/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg",
      vote_average: 8.5,
      vote_count: 31000,
      release_date: "2008-07-18",
      popularity: 95.8,
      view_age: 13,
      original_language: "en",
      original_title: "The Dark Knight",
      genre_ids: [18, 28, 80, 53],
      genres: [
        { id: 18, name: "Drama" },
        { id: 28, name: "Action" },
        { id: 80, name: "Crime" },
        { id: 53, name: "Thriller" },
      ],
      runtime: 152,
      status: "Released",
      tagline: "Why so serious?",
      budget: 185000000,
      revenue: 1004558444,
      homepage: "",
      imdb_id: "tt0468569",
    },
    {
      id: 8,
      title: "Interstellar",
      overview:
        "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
      poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
      backdrop_path: "/xJHokMbljvjADYdit5fK5VQsXEG.jpg",
      vote_average: 8.4,
      vote_count: 33000,
      release_date: "2014-11-05",
      popularity: 88.1,
      view_age: 13,
      original_language: "en",
      original_title: "Interstellar",
      genre_ids: [12, 18, 878],
      genres: [
        { id: 12, name: "Adventure" },
        { id: 18, name: "Drama" },
        { id: 878, name: "Science Fiction" },
      ],
      runtime: 169,
      status: "Released",
      tagline: "Mankind was born on Earth. It was never meant to die here.",
      budget: 165000000,
      revenue: 701729206,
      homepage: "http://www.interstellarmovie.net/",
      imdb_id: "tt0816692",
    },
  ];

  async getPopularMovies(page: number = 1): Promise<MovieResponse> {
    // Sort by popularity
    const sorted = [...this.mockMovies].sort(
      (a, b) => b.popularity - a.popularity,
    );
    return this.paginateResults(sorted, page);
  }

  async getTopRatedMovies(page: number = 1): Promise<MovieResponse> {
    // Sort by vote average
    const sorted = [...this.mockMovies].sort(
      (a, b) => b.vote_average - a.vote_average,
    );
    return this.paginateResults(sorted, page);
  }

  async getNowPlayingMovies(page: number = 1): Promise<MovieResponse> {
    // Filter for recent movies (2023-2024)
    const recent = this.mockMovies.filter(
      (m) => new Date(m.release_date) >= new Date("2023-01-01"),
    );
    return this.paginateResults(recent, page);
  }

  async getUpcomingMovies(page: number = 1): Promise<MovieResponse> {
    // For mock data, return movies from 2023-2024 as "upcoming"
    const upcoming = this.mockMovies.filter(
      (m) => new Date(m.release_date) >= new Date("2023-01-01"),
    );
    return this.paginateResults(upcoming, page);
  }

  async searchMovies(params: SearchParams): Promise<MovieResponse> {
    const { query, page = 1, year } = params;

    let filtered = this.mockMovies.filter(
      (movie) =>
        movie.title.toLowerCase().includes(query.toLowerCase()) ||
        movie.overview.toLowerCase().includes(query.toLowerCase()),
    );

    if (year) {
      filtered = filtered.filter(
        (movie) => new Date(movie.release_date).getFullYear() === year,
      );
    }

    return this.paginateResults(filtered, page);
  }

  async getMovieDetails(id: number): Promise<MovieDetails> {
    const movie = this.mockMovies.find((m) => m.id === id);
    if (!movie) {
      throw new Error(`Movie with id ${id} not found`);
    }
    return movie;
  }

  async getMoviesByGenre(
    genreId: number,
    page: number = 1,
  ): Promise<MovieResponse> {
    const filtered = this.mockMovies.filter((movie) =>
      movie.genre_ids?.includes(genreId),
    );
    return this.paginateResults(filtered, page);
  }

  async discoverMovies(params: DiscoverParams): Promise<MovieResponse> {
    let filtered = [...this.mockMovies];

    // Apply filters
    if (params.with_genres) {
      const genreId = parseInt(params.with_genres);
      filtered = filtered.filter((m) => m.genre_ids?.includes(genreId));
    }

    if (params.year) {
      filtered = filtered.filter(
        (m) => new Date(m.release_date).getFullYear() === params.year,
      );
    }

    if (params.vote_average_gte) {
      filtered = filtered.filter(
        (m) => m.vote_average >= params.vote_average_gte!,
      );
    }

    if (params.vote_average_lte) {
      filtered = filtered.filter(
        (m) => m.vote_average <= params.vote_average_lte!,
      );
    }

    // Apply sorting
    if (params.sort_by) {
      switch (params.sort_by) {
        case "popularity.desc":
          filtered.sort((a, b) => b.popularity - a.popularity);
          break;
        case "popularity.asc":
          filtered.sort((a, b) => a.popularity - b.popularity);
          break;
        case "vote_average.desc":
          filtered.sort((a, b) => b.vote_average - a.vote_average);
          break;
        case "vote_average.asc":
          filtered.sort((a, b) => a.vote_average - b.vote_average);
          break;
        case "release_date.desc":
          filtered.sort(
            (a, b) =>
              new Date(b.release_date).getTime() -
              new Date(a.release_date).getTime(),
          );
          break;
        case "release_date.asc":
          filtered.sort(
            (a, b) =>
              new Date(a.release_date).getTime() -
              new Date(b.release_date).getTime(),
          );
          break;
      }
    }

    return this.paginateResults(filtered, params.page || 1);
  }

  private paginateResults(
    movies: Movie[],
    page: number,
    pageSize: number = 20,
  ): MovieResponse {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const results = movies.slice(start, end);

    return {
      page,
      results,
      total_results: movies.length,
      total_pages: Math.ceil(movies.length / pageSize),
    };
  }
}
