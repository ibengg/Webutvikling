import { useEffect, useMemo, useState } from "react";
import "./movieDetails.css";
import type { MovieDetails as MovieDetailsType } from "../../types/movie";
import { EMPTY_MOVIE_DETAILS } from "../../types/movie";
import { useUserMovieList } from "../../context/UserMovieListProvider";

type MovieDetailsProps =
  | {
      movie: MovieDetailsType;
      movieId?: never;
      loadMovie?: never;
      onWatchedToggle?: (id: string, watched: boolean) => void;
      onWantToWatchToggle?: (id: string, wantToWatch: boolean) => void;
    }
  | {
      movie?: never;
      movieId: string;
      loadMovie?: (id: string) => Promise<MovieDetailsType>;
      onWatchedToggle?: (id: string, watched: boolean) => void;
      onWantToWatchToggle?: (id: string, wantToWatch: boolean) => void;
    };

export default function MovieDetails(props: MovieDetailsProps) {
  const [data, setData] = useState<MovieDetailsType | null>(null);
  const [loading, setLoading] = useState<boolean>(!("movie" in props));
  const [error, setError] = useState<string | null>(null);

  // Local state for checkboxes
  const [localWatched, setLocalWatched] = useState<boolean>(false);
  const [localWantToWatch, setLocalWantToWatch] = useState<boolean>(false);

  // Hent felles status/toggles fra context
  const { getStatus, toggleWatched, toggleWishlist, stateVersion } = useUserMovieList();

  const idToLoad = "movieId" in props ? props.movieId : undefined;

  // Laste-flyt når vi mottar movieId + loadMovie
  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!idToLoad) return;
      setLoading(true);
      setError(null);
      try {
        if (props.loadMovie) {
          const m = await props.loadMovie(idToLoad);
          if (!cancelled) setData(m);
        } else {
          // Placeholder: remove when wired to real data
          await new Promise((r) => setTimeout(r, 300));
          if (!cancelled) {
            setData({
              ...EMPTY_MOVIE_DETAILS,
              id: idToLoad,
              title: "Unknown movie",
              year: new Date().getFullYear(),
              description:
                "Placeholder. Pass a 'movie' prop or 'movieId' + 'loadMovie' to load real data.",
            });
          }
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || "Could not load movie");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (idToLoad) run();
    return () => {
      cancelled = true;
    };
  }, [idToLoad, props]);

  const movie = useMemo(
    () => ("movie" in props ? props.movie : data),
    [props, data]
  );

  // Finn gjeldende id (fra props.movie eller movieId)
  const currentId = movie?.id ?? idToLoad;

  // Sync lokale checkboxer fra context-status når:
  // - vi har en id, og
  // - context stateVersion endrer seg (dvs. backend/LS har oppdatert), eller
  // - vi bytter film i modalen
  useEffect(() => {
    if (!currentId) return;
    const s = getStatus(currentId);
    setLocalWatched(s.watched);
    setLocalWantToWatch(s.wishlist);
  }, [currentId, stateVersion]);

  // --- helpers ---
  const fmtRuntime = (min?: number) =>
    typeof min === "number" ? `${min} min` : undefined;
  const fmtList = (arr?: string[]) =>
    arr && arr.length ? arr.join(", ") : undefined;
  const fmtDate = (iso?: string) =>
    iso
      ? new Date(iso).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : undefined;

  // Handlers: oppdater lokalt UI, kall context, og legacy-callbacks
  const handleWatchedToggle = async () => {
    if (!currentId) return;
    const newValue = !localWatched;
    setLocalWatched(newValue);                    // optimistic UI
    await toggleWatched(currentId, newValue);     // context -> backend + persist
    props.onWatchedToggle?.(currentId, newValue); // legacy
  };

  const handleWantToWatchToggle = async () => {
    if (!currentId) return;
    const newValue = !localWantToWatch;
    setLocalWantToWatch(newValue);                       // optimistic UI
    await toggleWishlist(currentId, newValue);           // context -> backend + persist
    props.onWantToWatchToggle?.(currentId, newValue);    // legacy
  };

  if (loading) {
    return (
      <section className="details-loading" aria-busy="true" aria-live="polite">
        <div className="skeleton-cover" />
        <div className="skeleton-text" />
        <div className="skeleton-text-short" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="details-error" role="alert">
        <h2 className="error-title">Kunne ikke laste detaljer</h2>
        <p className="error-message">{error}</p>
      </section>
    );
  }

  if (!movie) {
    return (
      <section className="details-empty">
        <h2 className="empty-title">Ingen film funnet</h2>
        <p className="empty-message">
          Send inn <code>movie</code> eller <code>movieId</code> +{" "}
          <code>loadMovie</code>.
        </p>
      </section>
    );
  }

  const metaBlocks = [
    { label: "Director", value: movie.director },
    { label: "Writers", value: fmtList(movie.writers) },
    { label: "Main cast", value: fmtList(movie.cast) },
    { label: "Genres", value: fmtList(movie.genres) },
    { label: "Country", value: movie.country },
    { label: "Language", value: movie.language },
    { label: "Runtime", value: fmtRuntime(movie.runtimeMin) },
    { label: "Release", value: fmtDate(movie.releaseDate) },
    {
      label: "Rating",
      value:
        typeof movie.globalRating === "number"
          ? `${movie.globalRating} ${movie.ratingCount ? ` (${movie.ratingCount})` : ""}`
          : undefined,
    },
    {
      label: "Your rating",
      value:
        typeof movie.userRating === "number"
          ? `${movie.userRating}`
          : undefined,
    },
  ].filter((b) => b.value);

  return (
    <article className="details-container">
      <div className="movie-header">
        <div className="movie-poster-wrapper">
          {movie.cover ? (
            <img
              src={movie.cover}
              alt={`${movie.title} cover`}
              className="movie-poster"
              loading="lazy"
            />
          ) : (
            <div className="poster-fallback" aria-hidden />
          )}

          <div className="movie-checkboxes">
            <label className="movie-checkbox-label">
              <input
                type="checkbox"
                checked={localWatched}
                onChange={handleWatchedToggle}
                className="movie-checkbox"
                aria-label="Mark as watched"
              />
              <span className="checkbox-icon watched-icon" title="Watched">
                ✓
              </span>
            </label>

            <label className="movie-checkbox-label">
              <input
                type="checkbox"
                checked={localWantToWatch}
                onChange={handleWantToWatchToggle}
                className="movie-checkbox"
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

        <div className="movie-main-info">
          <h2 className="movie-title1">{movie.title}</h2>

          {metaBlocks.length > 0 && (
            <dl className="movie-meta">
              {metaBlocks.map(({ label, value }) => (
                <div className="movie-meta-row" key={label}>
                  <dt className="movie-meta-label">{label}</dt>
                  <dd className="movie-meta-value">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {movie.description && (
        <p className="movie-description">{movie.description}</p>
      )}

      {movie.userNotes && (
        <section className="user-notes">
          <h3 className="user-notes-title">Your notes</h3>
          <p className="user-notes-text">{movie.userNotes}</p>
        </section>
      )}
    </article>
  );
}
