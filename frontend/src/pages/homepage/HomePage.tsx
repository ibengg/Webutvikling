import React, { useState, useEffect } from "react";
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
} from "../../hooks/useMovies";
import { useMovieModal } from "../../hooks/useMovieModal";
import { useDebouncedSearch } from "../../hooks/useDebouncedSearch";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import "./HomePage.css";
import UserRating from "../../components/userRating/UserRating";

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

const HomePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [movies, setMovies] = useState<MovieCardProps[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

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

  const { selectedMovie, openModal, closeModal, loadMovie } = useMovieModal();

  // Debounced search
  const { debouncedValue: debouncedSearchTerm, visualLoading } =
    useDebouncedSearch(searchTerm, searchLoading, 300, 500);

  // Infinite scroll
  const combinedLoading = popularLoading || searchLoading;
  const { sentinelRef } = useInfiniteScroll({
    hasMore,
    isLoading: combinedLoading,
    onLoadMore: () => setCurrentPage((p) => p + 1),
    threshold: 0.1,
  });

  // Trigger movie search when debounced value changes
  useEffect(() => {
    if (!debouncedSearchTerm) return;
    search(debouncedSearchTerm, currentPage);
  }, [debouncedSearchTerm, currentPage, search]);

  // Fetch by genre
  useEffect(() => {
    if (!selectedGenre) return;
    const genreId = parseInt(selectedGenre, 10);
    if (!isNaN(genreId)) {
      fetchByGenre(genreId, currentPage);
    }
  }, [selectedGenre, currentPage, fetchByGenre]);

  // Reset pagination when a new search/filter is applied
  useEffect(() => {
    setCurrentPage(1);
    setMovies([]);
    setHasMore(true);
  }, [debouncedSearchTerm, selectedGenre]);

  // Build MovieCardProps when data changes
  useEffect(() => {
    let newMovies: MovieCardProps[] = [];
    let totalPages = 0;

    if (debouncedSearchTerm) {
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
    debouncedSearchTerm,
    selectedGenre,
    searchResults,
    genreMovies,
    popularMovies,
    currentPage,
    searchTotalPages,
    genreTotalPages,
    popularTotalPages,
  ]);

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
            <MovieCardsWithActions items={movies} onCardClick={openModal} />
            {hasMore && (
              <div
                ref={sentinelRef}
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
            {debouncedSearchTerm ? "No movies found" : "Loading..."}
          </div>
        )}
      </div>

      <ModalLayout
        open={!!selectedMovie}
        onClose={closeModal}
        ariaLabel="Movie Details"
      >
        {selectedMovie && (
          <div className="movie-modal">
            <MovieDetails
              key={selectedMovie}
              movieId={selectedMovie}
              loadMovie={loadMovie}
            />
            <UserRating
              movieId={selectedMovie}
              initialRating={0}
              initialReview=""
              onSubmit={(rating, review) =>
                console.log("Submit", selectedMovie, rating, review)
              }
              onDelete={() => console.log("Delete rating for", selectedMovie)}
            />
          </div>
        )}
      </ModalLayout>
    </div>
  );
};

export default HomePage;
