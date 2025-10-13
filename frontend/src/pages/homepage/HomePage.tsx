// frontend/src/pages/homepage/HomePage.tsx
import React, { useState, useEffect, useRef } from "react";
import "../../index.css";
import MovieCard, {
  type MovieCardProps,
} from "../../components/movieCard/MovieCard";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import SearchField from "../../components/searchfield/SearchField";
import BasicDropdown from "../../components/dropdown/BasicDropdown";
import {
  usePopularMovies,
  useSearchMovies,
  useMoviesByGenre,
} from "../../hooks/useMovies";
import { useMovieModal } from "../../hooks/useMovieModal";
import "./HomePage.css";

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

const HomePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [visualLoading, setVisualLoading] = useState(false);
  const [movies, setMovies] = useState<MovieCardProps[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const observerTarget = useRef<HTMLDivElement>(null);

  const {
    movies: popularMovies,
    loading: popularLoading,
    totalPages: popularTotalPages,
  } = usePopularMovies(currentPage);
  const {
    search,
    movies: searchResults,
    loading: searchLoading,
    totalPages: searchTotalPages,
  } = useSearchMovies();
  const {
    fetchByGenre,
    movies: genreMovies,
    totalPages: genreTotalPages,
  } = useMoviesByGenre();

  const {
    selectedMovie,
    movieStates,
    openModal,
    closeModal,
    loadMovie,
    handleWatchedToggle,
    handleWantToWatchToggle,
  } = useMovieModal();

  useEffect(() => {
    if (searchLoading) {
      setVisualLoading(true);
    } else if (!searchLoading && visualLoading) {
      const timeoutId = setTimeout(() => {
        setVisualLoading(false);
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [searchLoading, visualLoading]);

  useEffect(() => {
    if (!searchTerm) {
      return;
    }

    const timeoutId = setTimeout(() => {
      search(searchTerm, currentPage);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, currentPage, search]);

  useEffect(() => {
    if (!selectedGenre) {
      return;
    }

    const genreId = parseInt(selectedGenre, 10);
    if (!isNaN(genreId)) {
      fetchByGenre(genreId, currentPage);
    }
  }, [selectedGenre, currentPage, fetchByGenre]);

  useEffect(() => {
    setCurrentPage(1);
    setMovies([]);
    setHasMore(true);
  }, [searchTerm, selectedGenre]);

  useEffect(() => {
    let newMovies: MovieCardProps[] = [];
    let totalPages = 0;

    if (searchTerm) {
      if (searchResults.length > 0) {
        newMovies = searchResults.map((movie) => ({
          id: movie.id.toString(),
          title: movie.title,
          year: movie.release_date
            ? new Date(movie.release_date).getFullYear().toString()
            : "N/A",
          cover: movie.poster_path ? `${TMDB_IMG}${movie.poster_path}` : null,
        }));
        totalPages = searchTotalPages;
      }
    } else if (selectedGenre) {
      if (genreMovies.length > 0) {
        newMovies = genreMovies.map((movie) => ({
          id: movie.id.toString(),
          title: movie.title,
          year: new Date(movie.release_date).getFullYear().toString(),
          cover: movie.poster_path ? `${TMDB_IMG}${movie.poster_path}` : null,
        }));
        totalPages = genreTotalPages;
      }
    } else if (popularMovies.length > 0) {
      newMovies = popularMovies.map((movie) => ({
        id: movie.id.toString(),
        title: movie.title,
        year: new Date(movie.release_date).getFullYear().toString(),
        cover: movie.poster_path ? `${TMDB_IMG}${movie.poster_path}` : null,
      }));
      totalPages = popularTotalPages;
    }

    if (currentPage === 1) {
      setMovies(newMovies);
    } else if (newMovies.length > 0) {
      setMovies((prev) => {
        const existingIds = new Set(prev.map((m) => m.id));
        const uniqueNewMovies = newMovies.filter((m) => !existingIds.has(m.id));
        return [...prev, ...uniqueNewMovies];
      });
    }

    setHasMore(currentPage < totalPages);
  }, [
    searchTerm,
    selectedGenre,
    searchResults,
    genreMovies,
    popularMovies,
    currentPage,
    searchTotalPages,
    genreTotalPages,
    popularTotalPages,
  ]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !popularLoading &&
          !searchLoading
        ) {
          setCurrentPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, popularLoading, searchLoading]);

  return (
    <div className="homepage">
      <h1>Welcome to My Movie App</h1>
      <div className="search-and-filter">
        <SearchField
          value={searchTerm}
          onChange={(value) => setSearchTerm(value)}
          placeholder="Search for movies..."
          loading={visualLoading}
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
          onChange={(value) => setSelectedGenre(value || null)}
          placeholder="Filter by genre"
          className="dropdown-menu"
        />
      </div>
      <div className="movie-grid">
        {movies.length > 0 ? (
          <>
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                {...movie}
                onClick={openModal}
                watched={movieStates[movie.id]?.watched ?? false}
                wantToWatch={movieStates[movie.id]?.wantToWatch ?? false}
                onWatchedToggle={handleWatchedToggle}
                onWantToWatchToggle={handleWantToWatchToggle}
              />
            ))}
            {hasMore && (
              <div
                ref={observerTarget}
                style={{
                  gridColumn: "1 / -1",
                  textAlign: "center",
                  padding: "2rem",
                }}
              >
                Loading more...
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              padding: "2rem",
            }}
          >
            {searchTerm ? "No movies found" : "Loading..."}
          </div>
        )}
      </div>
      <ModalLayout
        open={!!selectedMovie}
        onClose={closeModal}
        ariaLabel="Movie Details"
      >
        {selectedMovie && (
          <MovieDetails
            key={`${selectedMovie}-${movieStates[selectedMovie]?.watched}-${movieStates[selectedMovie]?.wantToWatch}`}
            movieId={selectedMovie}
            loadMovie={loadMovie}
            onWatchedToggle={handleWatchedToggle}
            onWantToWatchToggle={handleWantToWatchToggle}
          />
        )}
      </ModalLayout>
    </div>
  );
};

export default HomePage;