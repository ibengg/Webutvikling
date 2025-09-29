import React from "react";
import "./MovieCard.css";
import InceptionCover from "../../assets/dummyData/inceptionMovieCover.png";
import MaxManus from "../../assets/dummyData/maxManusMovieCover.jpg";
import Interstellar from "../../assets/dummyData/interstellarMovieCover.jpg";

type MovieCardProps = {
    title: string;
    year: string;
    coverUrl?: string | null;
    onClick?: () => void;
};

const MovieCard: React.FC<MovieCardProps> = ({ title, year, coverUrl, onClick }) => {
    return (
      <div onClick={onClick} className="movie-card" >
        <div className="movie-poster">
          <img src={coverUrl ?? ""} alt={title} className="movie-img" loading="lazy" />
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
    { title: "Inception", year: "2010", coverUrl: InceptionCover },
    { title: "Max Manus", year: "2008", coverUrl: MaxManus },
    { title: "Interstellarrrrrrrrrrrrrrrrrrrrrrrrrrrrrr", year: "2014", coverUrl: Interstellar},
];

export function MovieCardDemo() {
    return (
      <div className="movieGrid">
        {DUMMY_MOVIES.map((m) => (
          <MovieCard key={`${m.title}-${m.year}`} {...m} />
        ))}
      </div>
    );
}