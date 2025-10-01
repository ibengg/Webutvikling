import React from "react";
import "./MovieCard.css";
import InceptionCover from "../../assets/dummyData/inceptionMovieCover.png";
import MaxManus from "../../assets/dummyData/maxManusMovieCover.jpg";
import Interstellar from "../../assets/dummyData/interstellarMovieCover.jpg";

export type MovieCardProps = {
  id: string;
  title: string;
  year: string;
  cover?: string | null;
  onClick?: (id: string) => void; // IKKE brukt ennå
};

const MovieCard: React.FC<MovieCardProps> = ({ id, title, year, cover, onClick }) => {
  const interactive = typeof onClick === "function"; // true først når du sender inn onClick

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (!interactive) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick!(id);
    }
  };

  return (
    <div 
      className="movie-card" 
      aria-label={`${title} (${year})`}
      {...(interactive
        ? { onClick: () => onClick!(id), onKeyDown: handleKeyDown, role: "button", tabIndex: 0 }
        : {})}
    >
      <div className="movie-poster">
        <img src={cover ?? ""} alt={title} className="movie-img" loading="lazy" />
      </div>

      <h3 className="movie-info" title={`${title} (${year})`}>
        <span className="movie-title">{title}</span>
        <span className="movie-year">({year})</span>
      </h3>
    </div>
  );
};
  
export default MovieCard;

// Demo component to showcase MovieCard usage

const DUMMY_MOVIES: MovieCardProps[] = [
  { id: "1", title: "Inception", year: "2010", cover: InceptionCover },
  { id: "2", title: "Max Manus", year: "2008", cover: MaxManus },
  { id: "3", title: "Interstellarrrrrrrrrrrrrrrrrrrrrrrrrrrrrr", year: "2014", cover: Interstellar},
];

export function MovieCardDemo() {
    return (
      <div className="movieGrid">
      {DUMMY_MOVIES.map((m) => (
        <MovieCard key={m.id} {...m} />
      ))}
    </div>
    );
}