// frontend/src/hooks/useMovieModal.ts
import { useState, useCallback } from "react";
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
}

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

export const useMovieModal = () => {
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null);
  const { loadMovieDetails } = useMovieDetails();

  const openModal = useCallback((id: string) => setSelectedMovie(id), []);
  const closeModal = useCallback(() => setSelectedMovie(null), []);

  const loadMovie = useCallback(
    async (id: string): Promise<MovieDetailsType> => {
      const m = await loadMovieDetails(id);

      if (!m) {
        return {
          id,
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
        id: String(m.id),
        title: m.title,
        year: m.year ?? 0,
        cover: m.cover ? `${TMDB_IMG}${m.cover}` : null,
        description: m.description ?? "",
        genres: m.genres ?? [],
        language: m.language ?? "unknown",
        runtimeMin: m.runtimeMin ?? 0,
        releaseDate: m.releaseDate ?? "",
        globalRating: m.globalRating ?? 0,
        ratingCount: m.ratingCount ?? 0,
      };
    },
    [loadMovieDetails]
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
    openModal,
    closeModal,
    loadMovie,
  };
};