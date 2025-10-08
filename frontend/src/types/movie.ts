/** Minimal data brukt i MovieCard */
export interface MoviePreview {
  id: string;
  title: string;
  year: number;
  cover?: string | null;
}

/** Detaljer om filmen, brukt i MovieDetails */
export interface MovieDetails extends MoviePreview {
  director?: string;
  writers?: string[];
  cast?: string[];
  genres?: string[];
  country?: string;
  language?: string;
  runtimeMin?: number;
  globalRating?: number;
  ratingCount?: number;
  description?: string;
  releaseDate?: string;
  userRating?: number; // Brukerens egen rating
  userNotes?: string; // Brukerens egne notater
  watched?: boolean; // Om brukeren har sett filmen
  wantToWatch?: boolean; // Om brukeren vil se filmen
}

/** Helper: a safe “empty” object you can spread and fill */
export const EMPTY_MOVIE_DETAILS: MovieDetails = {
  id: "",
  title: "",
  year: new Date().getFullYear(),
  cover: null,
  watched: false,
  wantToWatch: false,
};
