import { useState } from "react";
import ModalLayout from "./ModalLayout";
import "./modalDemo.css";
import MovieDetails from "../movieDetails/MovieDetails";
import { DUMMY_MOVIE_DETAILS } from "../../types/movie";

export default function ModalDemo() {
    const [open, setOpen] = useState(false);

    return (
        <div className="modal-demo">
        <button className="modal-demo__button" onClick={() => setOpen(true)}>
            Åpne filmdetaljer (modal)
        </button>

        <ModalLayout open={open} onClose={() => setOpen(false)} ariaLabel="Filmdetaljer">
            {/* Midlertidig eksempel: bytt til real data senere */}
            <MovieDetails movie={DUMMY_MOVIE_DETAILS} />

            <hr className="modal-sep" />

            <p>Her kommer rating av film...</p>
        </ModalLayout>
        </div>
    );
}

