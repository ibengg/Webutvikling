import React from "react";
import "./movieCard.css";

export type MovieCardProps = {
  id: string;
  title: string;
  year: string;
  cover?: string | null;
  onClick?: (id: string) => void; // IKKE brukt ennå
};

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";
const PLACEHOLDER = "https://via.placeholder.com/500x750?text=No+Image";

const MovieCard: React.FC<MovieCardProps> = ({
  id,
  title,
  year,
  cover,
  onClick,
}) => {
  const interactive = typeof onClick === "function"; // true først når du sender inn onClick

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (!interactive) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick!(id);
    }
  };

  // Tåler både full URL og ren poster_path
  const resolveCover = (c?: string | null) => {
    if (!c) return PLACEHOLDER;
    return c.startsWith("http") ? c : `${TMDB_IMG}${c}`;
  };

  return (
    <div
      className="movie-card"
      aria-label={`${title} (${year})`}
      {...(interactive
        ? {
            onClick: () => onClick!(id),
            onKeyDown: handleKeyDown,
            role: "button",
            tabIndex: 0,
          }
        : {})}
    >
      <div className="movie-poster">
        <img
          src={resolveCover(cover)}
          alt={title}
          className="movie-img"
          loading="lazy"
        />
      </div>

      <h3 className="movie-info" title={`${title} (${year})`}>
        <span className="movie-title">{title}</span>
        <span className="movie-year">({year})</span>
      </h3>
    </div>
  );
};

export default MovieCard;
