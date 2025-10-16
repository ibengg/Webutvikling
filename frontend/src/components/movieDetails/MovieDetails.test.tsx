import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import MovieDetails from "./MovieDetails";
import type { MovieDetails as MovieDetailsType } from "../../types/movie";
import * as UserMovieListProvider from "../../context/UserMovieListProvider";

const mockGetStatus = vi.fn();
const mockToggleWatched = vi.fn();
const mockToggleWishlist = vi.fn();

vi.mock("../../context/UserMovieListProvider", () => ({
  useUserMovieList: vi.fn(),
}));

const mockMovie: MovieDetailsType = {
  id: "tt1234567",
  title: "Test Movie",
  year: 2023,
  cover: "https://example.com/poster.jpg",
  description: "This is a test movie description",
  director: "Test Director",
  writers: ["Writer One", "Writer Two"],
  cast: ["Actor One", "Actor Two", "Actor Three"],
  genres: ["Action", "Drama"],
  country: "USA",
  language: "English",
  runtimeMin: 120,
  releaseDate: "2023-03-15",
  globalRating: 8.5,
  ratingCount: 1000,
  userRating: 9,
  userNotes: "Great movie!",
};

describe("MovieDetails", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockGetStatus.mockReturnValue({ watched: false, wishlist: false });
    mockToggleWatched.mockResolvedValue(undefined);
    mockToggleWishlist.mockResolvedValue(undefined);

    vi.mocked(UserMovieListProvider.useUserMovieList).mockReturnValue({
      getStatus: mockGetStatus,
      toggleWatched: mockToggleWatched,
      toggleWishlist: mockToggleWishlist,
      stateVersion: 0,
      items: [],
    });
  });

  describe("Rendering with movie prop", () => {
    it("renders movie details including poster and metadata", () => {
      render(<MovieDetails movie={mockMovie} />);

      expect(screen.getByText("Test Movie")).toBeInTheDocument();
      expect(
        screen.getByText("This is a test movie description")
      ).toBeInTheDocument();
      expect(screen.getByText("Test Director")).toBeInTheDocument();

      const poster = screen.getByAltText("Test Movie cover");
      expect(poster).toHaveAttribute("src", "https://example.com/poster.jpg");

      expect(screen.getByText("Director")).toBeInTheDocument();
      expect(screen.getByText("Writers")).toBeInTheDocument();
      expect(screen.getByText("Writer One, Writer Two")).toBeInTheDocument();
      expect(screen.getByText("Main cast")).toBeInTheDocument();
      expect(
        screen.getByText("Actor One, Actor Two, Actor Three")
      ).toBeInTheDocument();
      expect(screen.getByText("Genres")).toBeInTheDocument();
      expect(screen.getByText("Action, Drama")).toBeInTheDocument();
      expect(screen.getByText("Country")).toBeInTheDocument();
      expect(screen.getByText("USA")).toBeInTheDocument();
      expect(screen.getByText("Runtime")).toBeInTheDocument();
      expect(screen.getByText("120 min")).toBeInTheDocument();
    });

    it("renders poster fallback when cover is missing", () => {
      const movieWithoutCover = { ...mockMovie, cover: undefined };
      render(<MovieDetails movie={movieWithoutCover} />);
      expect(document.querySelector(".poster-fallback")).toBeInTheDocument();
    });
  });

  describe("Loading state with movieId", () => {
    it("shows loading skeleton initially", () => {
      const mockLoadMovie = vi.fn<(id: string) => Promise<MovieDetailsType>>(
        () => new Promise(() => {})
      );

      render(<MovieDetails movieId="tt1234567" loadMovie={mockLoadMovie} />);
      expect(document.querySelector(".details-loading")).toBeInTheDocument();
    });

    it("loads and displays movie data", async () => {
      const mockLoadMovie = vi.fn().mockResolvedValue(mockMovie);
      render(<MovieDetails movieId="tt1234567" loadMovie={mockLoadMovie} />);

      await waitFor(() => {
        expect(screen.getByText("Test Movie")).toBeInTheDocument();
      });
      expect(mockLoadMovie).toHaveBeenCalledWith("tt1234567");
    });

    it("displays error on load failure", async () => {
      const mockLoadMovie = vi
        .fn()
        .mockRejectedValue(new Error("Network error"));
      render(<MovieDetails movieId="tt1234567" loadMovie={mockLoadMovie} />);

      await waitFor(() => {
        expect(screen.getByRole("alert")).toBeInTheDocument();
      });
      expect(screen.getByText("Kunne ikke laste detaljer")).toBeInTheDocument();
      expect(screen.getByText("Network error")).toBeInTheDocument();
    });
  });

  describe("Checkbox interactions", () => {
    it("initializes checkboxes from context", () => {
      mockGetStatus.mockReturnValue({ watched: true, wishlist: false });
      render(<MovieDetails movie={mockMovie} />);

      expect(screen.getByLabelText("Mark as watched")).toBeChecked();
      expect(screen.getByLabelText("Add to watchlist")).not.toBeChecked();
    });

    it("toggles watched checkbox and calls handlers", async () => {
      const onWatchedToggle = vi.fn();
      render(
        <MovieDetails movie={mockMovie} onWatchedToggle={onWatchedToggle} />
      );

      const watchedCheckbox = screen.getByLabelText("Mark as watched");
      fireEvent.click(watchedCheckbox);

      await waitFor(() =>
        expect(mockToggleWatched).toHaveBeenCalledWith("tt1234567", true)
      );
      expect(onWatchedToggle).toHaveBeenCalledWith("tt1234567", true);
    });

    it("toggles watchlist checkbox and calls handlers", async () => {
      const onWantToWatchToggle = vi.fn();
      render(
        <MovieDetails
          movie={mockMovie}
          onWantToWatchToggle={onWantToWatchToggle}
        />
      );

      const watchlistCheckbox = screen.getByLabelText("Add to watchlist");
      fireEvent.click(watchlistCheckbox);

      await waitFor(() =>
        expect(mockToggleWishlist).toHaveBeenCalledWith("tt1234567", true)
      );
      expect(onWantToWatchToggle).toHaveBeenCalledWith("tt1234567", true);
    });
  });

  describe("Edge cases", () => {
    it("renders empty state when no movie is provided", async () => {
      render(<MovieDetails movie={null as any} />);
      await waitFor(() => {
        expect(screen.getByText("Ingen film funnet")).toBeInTheDocument();
        expect(screen.getByText(/Send inn/)).toBeInTheDocument();
      });
    });

    it("handles missing optional callback props gracefully", async () => {
      render(<MovieDetails movie={mockMovie} />);
      const watchedCheckbox = screen.getByLabelText("Mark as watched");
      expect(() => fireEvent.click(watchedCheckbox)).not.toThrow();
      await waitFor(() => expect(mockToggleWatched).toHaveBeenCalled());
    });

    it("displays rating without count when ratingCount is missing", () => {
      const movieWithoutCount = { ...mockMovie, ratingCount: undefined };
      render(<MovieDetails movie={movieWithoutCount} />);
      expect(screen.getByText("8.5")).toBeInTheDocument();
      expect(screen.queryByText(/\(1000\)/)).not.toBeInTheDocument();
    });
  });
});
