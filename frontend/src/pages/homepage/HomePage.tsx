import React, { useCallback, useState, useEffect } from "react";
import "../../index.css";
import MovieCard, {
  type MovieCardProps,
} from "../../components/movieCard/MovieCard";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import { MockMovieService } from "../../../../backend/src/services/MockMovieService";
import SearchField from "../../components/searchfield/SearchField";
import BasicDropdown from "../../components/dropdown/BasicDropdown";
import "./HomePage.css";

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

const HomePage: React.FC = () => {
  const movieService = new MockMovieService();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [movies, setMovies] = useState<MovieCardProps[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null);

  const loadMovie = useCallback(async (id: string) => {
    const movieDetails = await movieService.getMovieDetails(Number(id));
    return {
      id: movieDetails.id.toString(),
      title: movieDetails.title,
      year: new Date(movieDetails.release_date).getFullYear(),
      cover: movieDetails.poster_path
        ? `${TMDB_IMG}${movieDetails.poster_path}`
        : null,
      description: movieDetails.overview,
      genres:
        movieDetails.genres
          ?.map((genre) => genre.name)
          .filter((genre): genre is string => genre !== undefined) || [],
      language: movieDetails.original_language,
      runtimeMin: movieDetails.runtime,
      releaseDate: movieDetails.release_date,
      globalRating: movieDetails.vote_average,
      ratingCount: movieDetails.vote_count,
    };
  }, []);

  const openFor = (id: string) => setSelectedMovie(id);
  const close = () => setSelectedMovie(null);

  // Fetch movies on initial load
  useEffect(() => {
    movieService.getPopularMovies().then((response) => {
      if (response.results) {
        setMovies(
          response.results.map((movie) => ({
            id: movie.id.toString(),
            title: movie.title,
            year: new Date(movie.release_date).getFullYear().toString(),
            cover: movie.poster_path ? `${TMDB_IMG}${movie.poster_path}` : null,
          })),
        );
      } else {
        console.error("No results found in the response");
      }
    });
  }, []);

  // Fetch movies based on search term and genre
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm) {
        movieService.searchMovies({ query: searchTerm }).then((response) => {
          if (response.results) {
            setMovies(
              response.results.map((movie) => ({
                id: movie.id.toString(),
                title: movie.title,
                year: new Date(movie.release_date).getFullYear().toString(),
                cover: movie.poster_path
                  ? `${TMDB_IMG}${movie.poster_path}`
                  : null,
              })),
            );
          } else {
            console.error("No results found for searchMovies");
            setMovies([]); // Set an empty array if no results
          }
        });
      } else if (selectedGenre) {
        movieService
          .getMoviesByGenre(parseInt(selectedGenre))
          .then((response) => {
            if (response.results) {
              setMovies(
                response.results.map((movie) => ({
                  id: movie.id.toString(),
                  title: movie.title,
                  year: new Date(movie.release_date).getFullYear().toString(),
                  cover: movie.poster_path
                    ? `${TMDB_IMG}${movie.poster_path}`
                    : null,
                })),
              );
            } else {
              console.error("No results found for getMoviesByGenre");
              setMovies([]); // Set an empty array if no results
            }
          });
      } else {
        movieService.getPopularMovies().then((response) => {
          if (response.results) {
            setMovies(
              response.results.map((movie) => ({
                id: movie.id.toString(),
                title: movie.title,
                year: new Date(movie.release_date).getFullYear().toString(),
                cover: movie.poster_path
                  ? `${TMDB_IMG}${movie.poster_path}`
                  : null,
              })),
            );
          } else {
            console.error("No results found for getPopularMovies");
            setMovies([]); // Set an empty array if no results
          }
        });
      }
    }, 300); // Debounce for 300ms

    return () => clearTimeout(timeoutId); // Cleanup timeout
  }, [searchTerm, selectedGenre]);

  return (
    <div className="homepage">
      <h1>Welcome to My Movie App</h1>
      <div className="search-and-filter">
        <SearchField
          value={searchTerm}
          onChange={(value) => setSearchTerm(value)}
          placeholder="Search for movies..."
        />
        <BasicDropdown
          options={[
            { value: "", label: "All genres" },
            { value: "28", label: "Action" },
            { value: "12", label: "Adventure" },
            { value: "16", label: "Animation" },
            { value: "35", label: "Comedy" },
          ]}
          value={selectedGenre || ""}
          onChange={(value) => setSelectedGenre(value)}
          placeholder="Filter by genre"
          className="dropdown-menu"
        />
      </div>
      <div className="movie-grid">
        {movies.map((movie) => (
          <MovieCard key={movie.id} {...movie} onClick={openFor} />
        ))}
      </div>
      <ModalLayout
        open={!!selectedMovie}
        onClose={close}
        ariaLabel="Movie Details"
      >
        {selectedMovie && (
          <MovieDetails movieId={selectedMovie} loadMovie={loadMovie} />
        )}
      </ModalLayout>
    </div>
  );
};

export default HomePage;
