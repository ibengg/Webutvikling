import type { Movie } from "../hooks/useMovies";
import type { MovieCardProps } from "../components/movieCard/MovieCard";

export function toCard(m: Movie): MovieCardProps {
  return {
    id: m.id.toString(),
    title: m.title,
    year: m.release_date
      ? new Date(m.release_date).getFullYear().toString()
      : "N/A",
    cover: m.poster_path ?? null,
  };
}
