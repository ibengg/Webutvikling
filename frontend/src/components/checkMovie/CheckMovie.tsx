import React, { useEffect, useState } from "react";
import "./CheckMovie.css";
import { useUserMovieList } from "../../context/userMovieListContext";

type ControlledProps = {
    watched: boolean;
    wantToWatch: boolean;
    onWatchedChange?: (v: boolean) => void;
    onWantToWatchChange?: (v: boolean) => void;
    movieId?: never;
};
  
type SmartProps = {
    movieId: string;
    watched?: never;
    wantToWatch?: never;
    onWatchedChange?: (v: boolean) => void;      // fortsatt mulig å lytte
    onWantToWatchChange?: (v: boolean) => void;  // fortsatt mulig å lytte
};
  
type Common = {
    variant?: "overlay" | "inline";
    size?: "sm" | "md";
    className?: string;
    watchedLabel?: string;
    wantToWatchLabel?: string;
    watchedTitle?: string;
    wantToWatchTitle?: string;
    stopPropagation?: boolean;
};

type CheckMovieProps = (ControlledProps | SmartProps) & Common;

const CheckMovie: React.FC<CheckMovieProps> = (props) => {
    const {
        variant = "overlay",
        size = "md",
        className = "",
        watchedLabel = "Mark as watched",
        wantToWatchLabel = "Add to watchlist",
        watchedTitle = "Watched",
        wantToWatchTitle = "Want to watch",
        stopPropagation = true,
    } = props;
    
    const smart = "movieId" in props && !!props.movieId;
    const { getStatus, toggleWatched, toggleWishlist, stateVersion } =
    useUserMovieList();

    const [watched, setWatched] = useState(
    smart ? getStatus(props.movieId).watched : (props as any).watched
    );
    const [wantToWatch, setWantToWatch] = useState(
    smart ? getStatus(props.movieId).wishlist : (props as any).wantToWatch
    );

    // Sync fra context i smart-modus
    useEffect(() => {
    if (!smart) return;
    const s = getStatus(props.movieId);
    setWatched(s.watched);
    setWantToWatch(s.wishlist);
    }, [smart, stateVersion, getStatus, (props as SmartProps).movieId]);

    // Sync fra props i kontrollert modus
    useEffect(() => {
    if (smart) return;
    setWatched((props as ControlledProps).watched);
    setWantToWatch((props as ControlledProps).wantToWatch);
    }, [smart, (props as ControlledProps).watched, (props as ControlledProps).wantToWatch]);

    const stop = (e: React.MouseEvent) => { if (stopPropagation) e.stopPropagation(); };

    const onWatchedToggle = async (next: boolean) => {
    setWatched(next);
    if (smart) await toggleWatched((props as SmartProps).movieId, next);
    props.onWatchedChange?.(next);
    };

    const onWantToWatchToggle = async (next: boolean) => {
    setWantToWatch(next);
    if (smart) await toggleWishlist((props as SmartProps).movieId, next);
    props.onWantToWatchChange?.(next);
    };

    return (
        <div
            className={["check-movie", `check-movie--${variant}`, `check-movie--${size}`, className].join(" ")}
            onClick={stop}
            data-testid="check-movie"
        >
            <label className="cm-checkbox-label">
               <input
                    type="checkbox"
                    className="cm-checkbox"
                    checked={watched}
                    onChange={(e) => onWatchedToggle(e.target.checked)}
                    aria-label={watchedLabel}
                />
                <span
                    className={`cm-icon cm-icon--watched ${watched ? "is-active" : ""}`}
                    title={watchedTitle}
                    aria-hidden="true"
                >
                    ✓
                </span>
            </label>

            <label className="cm-checkbox-label">
                <input
                    type="checkbox"
                    className="cm-checkbox"
                    checked={wantToWatch}
                    onChange={(e) => onWantToWatchToggle(e.target.checked)}
                    aria-label={wantToWatchLabel}
                />
                <span
                    className={`cm-icon cm-icon--watchlist ${wantToWatch ? "is-active" : ""}`}
                    title={wantToWatchTitle}
                    aria-hidden="true"
                >
                    +
                </span>
            </label>
        </div>
    );
};
    
export default CheckMovie;
