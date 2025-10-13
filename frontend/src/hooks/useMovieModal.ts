// frontend/src/hooks/useMovieModal.ts
import { useState, useCallback, useRef, useEffect } from "react";
import { useMovieDetails } from "./useMovies";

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
  watched?: boolean;
  wantToWatch?: boolean;
}

interface MovieStates {
  watched: boolean;
  wantToWatch: boolean;
}

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

export const useMovieModal = () => {
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null);
  const [movieStates, setMovieStates] = useState<Record<string, MovieStates>>({});
  
  const movieStatesRef = useRef(movieStates);
  movieStatesRef.current = movieStates;

  const { loadMovieDetails: loadMovieDetailsHook } = useMovieDetails();

  const handleWatchedToggle = useCallback((id: string, watched: boolean) => {
    setMovieStates((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        watched,
      },
    }));
  }, []);

  const handleWantToWatchToggle = useCallback((id: string, wantToWatch: boolean) => {
    setMovieStates((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        wantToWatch,
      },
    }));
  }, []);

  const loadMovie = useCallback(
    async (id: string): Promise<MovieDetailsType> => {
      const movieDetails = await loadMovieDetailsHook(id);
      const currentStates = movieStatesRef.current;

      if (!movieDetails) {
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
          watched: currentStates[id]?.watched ?? false,
          wantToWatch: currentStates[id]?.wantToWatch ?? false,
        };
      }

      return {
        ...movieDetails,
        cover: movieDetails.cover ? `${TMDB_IMG}${movieDetails.cover}` : null,
        watched: currentStates[id]?.watched ?? false,
        wantToWatch: currentStates[id]?.wantToWatch ?? false,
      };
    },
    [loadMovieDetailsHook]
  );

  const openModal = useCallback((id: string) => {
    setSelectedMovie(id);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedMovie(null);
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && selectedMovie) {
        event.preventDefault();
        event.stopPropagation();
        closeModal();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [selectedMovie, closeModal]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const modalElement = document.querySelector(".movie-modal"); // CSS-klassen til modalen din
      if (selectedMovie && modalElement && !modalElement.contains(event.target as Node)) {
        closeModal();
      }
    };
  
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedMovie, closeModal]);

  return {
    selectedMovie,
    movieStates,
    openModal,
    closeModal,
    loadMovie,
    handleWatchedToggle,
    handleWantToWatchToggle,
  };
};