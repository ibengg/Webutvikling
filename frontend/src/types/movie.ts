import Interstellar from "../assets/dummyData/interstellarMovieCover.jpg";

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
}
  
/** Helper: a safe “empty” object you can spread and fill */
export const EMPTY_MOVIE_DETAILS: MovieDetails = {
    id: "",
    title: "",
    year: new Date().getFullYear(),
    cover: null,
};

/** Dummy data for styling / testing MovieDetails ---- SKAL FJERNES ETTERHVERT */
export const DUMMY_MOVIE_DETAILS: MovieDetails = {
    id: "1",
    title: "Interstellar",
    year: 2014,
    cover: Interstellar,
    description:
        "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival. " +
        "This is a long dummy text to see how wrapping and spacing behaves when styling the description area.",
    director: "Christopher Nolan",
    writers: ["Jonathan Nolan", "Christopher Nolan"],
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain", "Michael Caine"],
    genres: ["Sci-Fi", "Adventure", "Drama"],
    country: "USA",
    language: "English",
    runtimeMin: 169,
    globalRating: 8.6,
    ratingCount: 2100000,
    releaseDate: "2014-11-07",
    userRating: 9,
    userNotes:
        "My personal notes: amazing soundtrack, visuals are breathtaking. " +
        "This is just extra dummy text to test how multiple lines of notes behave when styling.",
};
  