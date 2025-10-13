// frontend/src/pages/homepage/HomePage.tsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import "../../index.css";
import { type MovieCardProps } from "../../components/movieCard/MovieCard";
import MovieCardsWithActions from "../../components/movieCard/MovieCardsWithActions";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import SearchField from "../../components/searchfield/SearchField";
import BasicDropdown from "../../components/dropdown/BasicDropdown";
import {
  usePopularMovies,
  useSearchMovies,
  useMoviesByGenre,
  useMovieDetails,
  useUserMovieActions,
} from "../../hooks/useMovies";
import "./HomePage.css";

interface MovieDetailsType {
  id: string;
  title: string;
  year: number;
  cover: string | null;
  description: string;
  genres: string[];
  language: string;
  runtimeMin: number;
  releaseDate: string;
  globalRating: number;
  ratingCount: number;
}

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

const HomePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null);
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
  
  const { loadMovieDetails: loadMovieDetailsHook } = useMovieDetails();

  const { markWatched, addWishlist, remove } = useUserMovieActions();

  const loadMovie = useCallback(
    async (id: string): Promise<MovieDetailsType> => {
      const movie = await loadMovieDetailsHook(id);

      if (!movie) {
        return {
          id: id,
          title: "Movie Not Found",
          year: 0,
          cover: null,
          description: "Unable to load movie details",
          genres: [],
          language: "unknown",
          runtimeMin: 0,
          releaseDate: "",
          globalRating: 0,
          ratingCount: 0,
        };
      }

      return {
        ...movie,
        cover: movie.cover ? `${TMDB_IMG}${movie.cover}` : null,
      };
    },
    [loadMovieDetailsHook]
  );

  const openFor = (id: string) => setSelectedMovie(id);
  const close = () => setSelectedMovie(null);

  // “Typing”-loader for søkefelt
  useEffect(() => {
    if (searchLoading) {
      setVisualLoading(true);
    } else if (!searchLoading && visualLoading) {
      const timeoutId = setTimeout(() => setVisualLoading(false), 500);
      return () => clearTimeout(timeoutId);
    }
  }, [searchLoading, visualLoading]);

  // Debounced søk
  useEffect(() => {
    if (!searchTerm) return;
    const timeoutId = setTimeout(() => {
      search(searchTerm, currentPage);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, currentPage, search]);

  // Hent per sjanger
  useEffect(() => {
    if (!selectedGenre) return;
    const genreId = parseInt(selectedGenre, 10);
    if (!isNaN(genreId)) {
      fetchByGenre(genreId, currentPage);
    }
  }, [selectedGenre, currentPage, fetchByGenre]);

  // Reset paginering ved nytt søk/filtrering
  useEffect(() => {
    setCurrentPage(1);
    setMovies([]);
    setHasMore(true);
  }, [searchTerm, selectedGenre]);

  // Bygg MovieCardProps når data endrer seg
  useEffect(() => {
    let newMovies: MovieCardProps[] = [];
    let totalPages = 0;

    if (searchTerm) {
      if (searchResults.length > 0) {
        newMovies = searchResults.map((m) => ({
          id: m.id.toString(),
          title: m.title,
          year: m.release_date
            ? new Date(m.release_date).getFullYear().toString()
            : "N/A",
          cover: m.poster_path ? `${TMDB_IMG}${m.poster_path}` : null,
        }));
        totalPages = searchTotalPages;
      }
    } else if (selectedGenre) {
      if (genreMovies.length > 0) {
        newMovies = genreMovies.map((m) => ({
          id: m.id.toString(),
          title: m.title,
          year: new Date(m.release_date).getFullYear().toString(),
          cover: m.poster_path ? `${TMDB_IMG}${m.poster_path}` : null,
        }));
        totalPages = genreTotalPages;
      }
    } else if (popularMovies.length > 0) {
      newMovies = popularMovies.map((m) => ({
        id: m.id.toString(),
        title: m.title,
        year: new Date(m.release_date).getFullYear().toString(),
        cover: m.poster_path ? `${TMDB_IMG}${m.poster_path}` : null,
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

  // Infinite scroll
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
    if (currentTarget) observer.observe(currentTarget);

    return () => {
      if (currentTarget) observer.unobserve(currentTarget);
    };
  }, [hasMore, popularLoading, searchLoading]);

    // Modal-handlere (knyttet til backend; ikke delt state med grid – det er ok)
    const modalWatchedToggle = async (id: string, watched: boolean) => {
      const tmdbId = parseInt(id, 10);
      if (watched) {
        await markWatched(tmdbId);
      } else {
        await remove(tmdbId);
      }
    };
  
    const modalWantToWatchToggle = async (id: string, wantToWatch: boolean) => {
      const tmdbId = parseInt(id, 10);
      if (wantToWatch) {
        await addWishlist(tmdbId);
      } else {
        await remove(tmdbId);
      }
    };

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
            <MovieCardsWithActions
              items={movies}
              onCardClick={openFor}
              // initialState kan stå tom her – du har ikke myList i HomePage ennå
            />
            {hasMore && (
              <div
                ref={observerTarget}
                style={{ gridColumn: "1 / -1", textAlign: "center", padding: "2rem" }}
              >
                Loading more...
              </div>
            )}
          </>
        ) : (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "2rem" }}>
            {searchTerm ? "No movies found" : "Loading..."}
          </div>
        )}
      </div>

      <ModalLayout
        open={!!selectedMovie}
        onClose={close}
        ariaLabel="Movie Details"
      >
        {selectedMovie && (
          <MovieDetails
            key={selectedMovie}
            movieId={selectedMovie}
            loadMovie={loadMovie}
            onWatchedToggle={modalWatchedToggle}
            onWantToWatchToggle={modalWantToWatchToggle}
          />
        )}
      </ModalLayout>
    </div>
  );
};

export default HomePage;
