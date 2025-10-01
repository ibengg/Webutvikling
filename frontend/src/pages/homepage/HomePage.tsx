import React,{ useState, useEffect } from 'react';
import '../../index.css';
import MovieCard, { type MovieCardProps } from '../../components/movieCard/MovieCard';
import { MockMovieService } from "../../../../backend/src/services/MockMovieService";
import SearchField from '../../components/searchfield/SearchField';
import BasicDropdown from '../../components/dropdown/BasicDropdown';
import "./HomePage.css";

const HomePage: React.FC = () => {
  const movieService = new MockMovieService(); // Instantiate the mock service
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [movies, setMovies] = useState<MovieCardProps[]>([]);
  
  // Fetch movies on initial load
  useEffect(() => {
    movieService.getPopularMovies().then((response) => {
      if (response.results) {
        setMovies(
          response.results.map((movie) => ({
            id: movie.id.toString(),
            title: movie.title,
            year: new Date(movie.release_date).getFullYear().toString(),
            cover: movie.poster_path,
          }))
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
        movieService
          .searchMovies({ query: searchTerm })
          .then((response) => {
            if (response.results) {
              setMovies(
                response.results.map((movie) => ({
                  id: movie.id.toString(),
                  title: movie.title,
                  year: new Date(movie.release_date).getFullYear().toString(),
                  cover: movie.poster_path,
                }))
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
                  cover: movie.poster_path,
                }))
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
                cover: movie.poster_path,
              }))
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
            { value: "", label: "All genres"},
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
          {movies.length > 0 ? (
            movies.map((movie) => <MovieCard key={movie.id} {...movie} />)
          ) : (
            <p>No movies found.</p>
          )}
      </div>
    </div>
  );
};

export default HomePage;