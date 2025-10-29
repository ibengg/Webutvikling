import React from "react";
import MovieCard, { type MovieCardProps } from "./MovieCard";
import { useUserMovieList } from "../../context/userMovieListContext";

type Props = {
  items: MovieCardProps[];
  onCardClick?: (id: string) => void;
};

const MovieCardsWithActions: React.FC<Props> = ({ items, onCardClick }) => {
  const { toggleWatched, toggleWishlist } = useUserMovieList();

  return (
    <>
      {items.map((m) => {
        return (
          <MovieCard
            key={m.id}
            {...m}
            onWatchedToggle={(id, on) => void toggleWatched(id, on)}
            onWantToWatchToggle={(id, on) => void toggleWishlist(id, on)}
            onClick={onCardClick}
          />
        );
      })}
    </>
  );
};

export default MovieCardsWithActions;
