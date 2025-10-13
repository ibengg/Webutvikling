import React from "react";
import MovieCard, { type MovieCardProps } from "./MovieCard";
import { useUserMovieActions } from "../../hooks/useMovies";

type State = Record<string, { watched: boolean; wantToWatch: boolean }>;

type Props = {
  items: MovieCardProps[];
  onCardClick?: (id: string) => void;
  /** Prefill, f.eks. fra myList-query på ProfilePage */
  initialState?: State;
};

const MovieCardsWithActions: React.FC<Props> = ({
  items,
  onCardClick,
  initialState = {},
}) => {
  const { markWatched, addWishlist, remove } = useUserMovieActions();

  const [state, setState] = React.useState<State>(initialState);

  // Hold lokalt state synkron med nye items/initialState ved re-mount.
  React.useEffect(() => {
    setState((prev) => ({ ...initialState, ...prev }));
  }, [initialState]);

  const onWatchedToggle = async (id: string, watched: boolean) => {
    const tmdbId = parseInt(id, 10);
    // Optimistic UI
    setState((prev) => ({
      ...prev,
      [id]: { watched, wantToWatch: prev[id]?.wantToWatch ?? false },
    }));

    try {
      if (watched) {
        // Oppgrader til WATCHED (setter watchedAt på server)
        await markWatched(tmdbId);
      } else {
        // Fjerner hele relasjonen hvis man “avhaker” watched
        await remove(tmdbId);
      }
    } catch (e) {
      // Rollback ved feil
      setState((prev) => ({
        ...prev,
        [id]: { watched: !watched, wantToWatch: prev[id]?.wantToWatch ?? false },
      }));
      console.error(e);
    }
  };

  const onWantToWatchToggle = async (id: string, wantToWatch: boolean) => {
    const tmdbId = parseInt(id, 10);
    // Optimistic UI
    setState((prev) => ({
      ...prev,
      [id]: { watched: prev[id]?.watched ?? false, wantToWatch },
    }));

    try {
      if (wantToWatch) {
        // Legg på WISHLIST
        await addWishlist(tmdbId);
      } else {
        // Fjern fra lista om man “avhaker” wishlist
        await remove(tmdbId);
      }
    } catch (e) {
      // Rollback ved feil
      setState((prev) => ({
        ...prev,
        [id]: { watched: prev[id]?.watched ?? false, wantToWatch: !wantToWatch },
      }));
      console.error(e);
    }
  };

  return (
    <>
      {items.map((m) => (
        <MovieCard
          key={m.id}
          {...m}
          onClick={onCardClick}
          watched={state[m.id]?.watched ?? false}
          wantToWatch={state[m.id]?.wantToWatch ?? false}
          onWatchedToggle={onWatchedToggle}
          onWantToWatchToggle={onWantToWatchToggle}
        />
      ))}
    </>
  );
};

export default MovieCardsWithActions;