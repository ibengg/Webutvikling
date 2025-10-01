import React, { useCallback, useState } from 'react';
import '../../index.css';
import MovieCard from "../../components/movieCard/MovieCard";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";

// demo-data (slik at MovieCard.tsx kun er en presentasjonskomponent)
import InceptionCover from "../../assets/dummyData/inceptionMovieCover.png";
import MaxManus from "../../assets/dummyData/maxManusMovieCover.jpg";
import Interstellar from "../../assets/dummyData/interstellarMovieCover.jpg";

type DemoMovie = { id: string; title: string; year: string; cover?: string | null };

const DUMMY_MOVIES: DemoMovie[] = [
  { id: "1", title: "Inception", year: "2010", cover: InceptionCover },
  { id: "2", title: "Max Manus", year: "2008", cover: MaxManus },
  { id: "3", title: "Interstellarrrrrrrrrrrrrrrrrrrrrrrrrrrrrr", year: "2014", cover: Interstellar },
];

const HomePage: React.FC = () => {
  const [selectedMovie, setSelectedMovie] = useState<string | null>(null);

  // Denne kan byttes ut med ekte API-kall senere
  const loadMovie = useCallback(async (id: string) => {
    // Simuler nettverkskall
    await new Promise((r) => setTimeout(r, 250));

    // Slå opp i demo-data kun for visning nå
    const base = DUMMY_MOVIES.find((m) => m.id === id);
    return {
      id,
      title: base?.title ?? "Unknown",
      year: Number(base?.year ?? "—") || new Date().getFullYear(),
      cover: base?.cover ?? undefined,
      description:
        "Dette er demo-data. Koble til backend ved å erstatte loadMovie med et API-kall.",
      director: "Demo Director",
      writers: ["Writer One", "Writer Two"],
      cast: ["Actor A", "Actor B"],
      genres: ["Sci-Fi", "Drama"],
      country: "USA",
      language: "English",
      runtimeMin: 148,
      releaseDate: "2010-07-16",
      globalRating: 8.8,
      ratingCount: 2000000,
      userRating: undefined,
      userNotes: undefined,
    };
  }, []);

  const openFor = (id: string) => setSelectedMovie(id);
  const close = () => setSelectedMovie(null);
  
  return (
    <div>
      <h2>Home Page</h2>

      <div className="movie-grid">
        {DUMMY_MOVIES.map((m) => (
          <MovieCard key={m.id} {...m} onClick={openFor} />
        ))}
      </div>

      <ModalLayout
        open={!!selectedMovie}
        onClose={close}
        ariaLabel="Filmdetaljer"
      >
        {selectedMovie && (
          <MovieDetails movieId={selectedMovie} loadMovie={loadMovie} />
        )}
      </ModalLayout>

    </div>
  );
};

export default HomePage;