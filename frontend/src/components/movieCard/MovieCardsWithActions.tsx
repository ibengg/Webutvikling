import React from "react";
import MovieCard, { type MovieCardProps } from "./MovieCard";
import { useUserMovieList } from "../../context/UserMovieListProvider";

type Props = {
  items: MovieCardProps[];
  onCardClick?: (id: string) => void;
};

const MovieCardsWithActions: React.FC<Props> = ({ items, onCardClick }) => {
  const { getStatus, toggleWatched, toggleWishlist } = useUserMovieList();

  return (
    <>
      {items.map((m) => {
        const s = getStatus(m.id);
        return (
          <MovieCard
            key={m.id}
            {...m}
            watched={s.watched}
            wantToWatch={s.wishlist}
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
