import React from "react";
import FallbackCover from "../fallbackCover/FallbackCover";
import "./MovieCard.css";
import CheckMovie from "../checkMovie/CheckMovie";

export type MovieCardProps = {
  id: string;
  title: string;
  year: string;
  cover?: string | null;

  onClick?: (id: string) => void;
  onWatchedToggle?: (id: string, watched: boolean) => void;
  onWantToWatchToggle?: (id: string, wantToWatch: boolean) => void;
};

const MovieCard: React.FC<MovieCardProps> = ({
  id,
  title,
  year,
  cover,
  onClick,
  onWatchedToggle,
  onWantToWatchToggle,
}) => {
  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = e.currentTarget.nextElementSibling as HTMLElement | null;
      next?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = e.currentTarget.previousElementSibling as HTMLElement | null;
      prev?.focus();
    } else if ((e.key === "Enter" || e.key === " ") && onClick) {
      e.preventDefault();
      onClick(id);
    }
  };

  return (
    <div
      className="movie-card"
      data-testid="movie-card"
      aria-label={`${title} (${year})`}
      tabIndex={0}
      {...(onClick
        ? {
            onClick: () => onClick(id),
            onKeyDown: handleKeyDown,
            role: "button",
          }
        : {})}
    >
      <div className="movie-poster-wrapper" 
      data-testid="movie-poster-wrapper"
      >
        <FallbackCover
          src={cover ?? null}
          alt={`${title} cover`}
          className="movie-poster"
          data-testid="movie-poster"
        />
        <CheckMovie
          movieId={id}
          variant="overlay"
          size="md"
          onWatchedChange={(v) => onWatchedToggle?.(id, v)}
          onWantToWatchChange={(v) => onWantToWatchToggle?.(id, v)}
          stopPropagation
        />
      </div>
      <h3 className="movie-info" data-testid="movie-info" title={`${title} (${year})`}>
        <span className="movie-title"
              data-testid="movie-title"
        >{title}</span>
        <span className="movie-year" data-testid="movie-year" >({year})</span>
      </h3>
    </div>
  );
};

export default MovieCard;
