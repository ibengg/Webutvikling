import React, { useEffect, useState } from "react";
import FallbackCover from "../fallbackCover/FallbackCover";
import "./movieCard.css";

export type MovieCardProps = {
  id: string;
  title: string;
  year: string;
  cover?: string | null;
  watched?: boolean;
  wantToWatch?: boolean;
  onClick?: (id: string) => void;
  onWatchedToggle?: (id: string, watched: boolean) => void;
  onWantToWatchToggle?: (id: string, wantToWatch: boolean) => void;
};

const MovieCard: React.FC<MovieCardProps> = ({
  id,
  title,
  year,
  cover,
  watched = false,
  wantToWatch = false,
  onClick,
  onWatchedToggle,
  onWantToWatchToggle,
}) => {
  const [localWatched, setLocalWatched] = useState(watched);
  const [localWantToWatch, setLocalWantToWatch] = useState(wantToWatch);

  // Hold kortet synkronisert med props
  useEffect(() => {
    setLocalWatched(watched);
    setLocalWantToWatch(wantToWatch);
  }, [watched, wantToWatch]);

  const handleWatchedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const newValue = e.target.checked;
    setLocalWatched(newValue);
    onWatchedToggle?.(id, newValue);
  };

  const handleWantToWatchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const newValue = e.target.checked;
    setLocalWantToWatch(newValue);
    onWantToWatchToggle?.(id, newValue);
  };

  const handleCheckboxContainerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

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
        <div
          className="movie-checkboxes"
          onClick={handleCheckboxContainerClick}
        >
          <label
            className={`movie-checkbox-label ${localWatched ? "active" : ""}`}
          >
            <input
              type="checkbox"
              checked={localWatched}
              onChange={handleWatchedChange}
              className="movie-checkbox"
              data-testid="movie-checkbox"
              aria-label="Mark as watched"
            />
            <span className="checkbox-icon watched-icon" title="Watched">
              ✓
            </span>
          </label>

          <label
            className={`movie-checkbox-label ${localWantToWatch ? "active" : ""}`}
          >
            <input
              type="checkbox"
              checked={localWantToWatch}
              onChange={handleWantToWatchChange}
              className="movie-checkbox"
              data-testid="movie-checkbox"
              aria-label="Add to watchlist"
            />
            <span
              className="checkbox-icon watchlist-icon"
              title="Want to watch"
            >
              +
            </span>
          </label>
        </div>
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
