import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import HomePage from "./HomePage";
import type { MoviePreview } from "../../types/movie";
import * as useMoviesHooks from "../../hooks/useMovies";
import * as useMovieModalHook from "../../hooks/useMovieModal";
import * as UserMovieListProvider from "../../context/UserMovieListProvider";

vi.mock("../../hooks/useMovies");
vi.mock("../../hooks/useMovieModal");
vi.mock("../../context/UserMovieListProvider", () => ({
  useUserMovieList: vi.fn(),
}));

const mockIntersectionObserver = vi.fn();
mockIntersectionObserver.mockReturnValue({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
});
window.IntersectionObserver = mockIntersectionObserver as any;

const mockPopularMovies: (MoviePreview & {
  release_date: string;
  poster_path: string;
  vote_average: number;
})[] = [
  {
    id: "1",
    title: "Popular Movie 1",
    year: 2023,
    release_date: "2023-01-15",
    poster_path: "/poster1.jpg",
    vote_average: 8.0,
  },
  {
    id: "2",
    title: "Popular Movie 2",
    year: 2023,
    release_date: "2023-02-20",
    poster_path: "/poster2.jpg",
    vote_average: 7.5,
  },
];

const mockSearchResults: (MoviePreview & {
  release_date: string;
  poster_path: string;
  vote_average: number;
})[] = [
  {
    id: "10",
    title: "Search Result 1",
    year: 2022,
    release_date: "2022-05-10",
    poster_path: "/search1.jpg",
    vote_average: 6.5,
  },
];

const mockGenreMovies: (MoviePreview & {
  release_date: string;
  poster_path: string;
  vote_average: number;
})[] = [
  {
    id: "20",
    title: "Action Movie 1",
    year: 2021,
    release_date: "2021-07-20",
    poster_path: "/action1.jpg",
    vote_average: 7.8,
  },
];

describe("HomePage", () => {
  const mockSearch = vi.fn();
  const mockFetchByGenre = vi.fn();
  const mockOpenModal = vi.fn();
  const mockCloseModal = vi.fn();
  const mockLoadMovie = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    vi.mocked(UserMovieListProvider.useUserMovieList).mockReturnValue({
      getStatus: vi.fn().mockReturnValue({ watched: false, wishlist: false }),
      toggleWatched: vi.fn(),
      toggleWishlist: vi.fn(),
      stateVersion: 0,
      items: [],
    });

    vi.mocked(useMoviesHooks.usePopularMovies).mockReturnValue({
      movies: mockPopularMovies,
      loading: false,
      totalPages: 5,
      error: undefined,
      refetch: vi.fn(),
    });

    vi.mocked(useMoviesHooks.useSearchMovies).mockReturnValue({
      search: mockSearch,
      movies: [],
      loading: false,
      totalPages: 0,
      error: undefined,
    });

    vi.mocked(useMoviesHooks.useMoviesByGenre).mockReturnValue({
      fetchByGenre: mockFetchByGenre,
      movies: [],
      loading: false,
      totalPages: 0,
      error: undefined,
    });

    vi.mocked(useMovieModalHook.useMovieModal).mockReturnValue({
      selectedMovie: null,
      openModal: mockOpenModal,
      closeModal: mockCloseModal,
      loadMovie: mockLoadMovie,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders homepage with title and popular movies", () => {
    render(<HomePage />);
    expect(screen.getByText("Welcome to My Movie App")).toBeInTheDocument();
    expect(screen.getByText("Popular Movie 1")).toBeInTheDocument();
    expect(screen.getByText("Popular Movie 2")).toBeInTheDocument();
  });

  it("performs search and displays results", async () => {
    vi.useRealTimers();

    const { rerender } = render(<HomePage />);
    const input = screen.getByPlaceholderText("Search for movies...");
    fireEvent.change(input, { target: { value: "search" } });

    vi.mocked(useMoviesHooks.useSearchMovies).mockReturnValue({
      search: mockSearch,
      movies: mockSearchResults,
      loading: false,
      totalPages: 1,
      error: undefined,
    });

    rerender(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText("Search Result 1")).toBeInTheDocument();
      expect(screen.queryByText("Popular Movie 1")).not.toBeInTheDocument();
    });
  });

  it("fetches and displays genre-filtered movies", async () => {
    vi.useRealTimers();

    vi.mocked(useMoviesHooks.useMoviesByGenre).mockReturnValue({
      fetchByGenre: mockFetchByGenre,
      movies: mockGenreMovies,
      loading: false,
      totalPages: 1,
      error: undefined,
    });

    const { rerender } = render(<HomePage />);
    const dropdown = screen.getAllByRole("button", { name: /all genres/i })[0];
    fireEvent.click(dropdown);
    fireEvent.click(screen.getByText("Action"));

    rerender(<HomePage />);

    await waitFor(() => {
      expect(screen.getByText("Action Movie 1")).toBeInTheDocument();
    });
  });

  it("opens and closes movie modal", async () => {
    vi.useRealTimers();

    vi.mocked(useMovieModalHook.useMovieModal).mockReturnValue({
      selectedMovie: "123",
      openModal: mockOpenModal,
      closeModal: mockCloseModal,
      loadMovie: mockLoadMovie,
    });

    render(<HomePage />);
    const closeButton = screen.getAllByLabelText("Close dialog")[0];
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(mockCloseModal).toHaveBeenCalled();
    });
  });

  it("handles infinite scroll and prevents duplicate movies", async () => {
    vi.useRealTimers();

    let observerCallback: IntersectionObserverCallback;

    mockIntersectionObserver.mockImplementation((callback) => {
      observerCallback = callback;
      return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
    });

    const { rerender } = render(<HomePage />);

    const page2Movies = [
      {
        id: "3",
        title: "Popular Movie 3",
        year: 2023,
        release_date: "2023-03-10",
        poster_path: "/poster3.jpg",
        vote_average: 7.0,
      },
    ];

    observerCallback!(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );

    vi.mocked(useMoviesHooks.usePopularMovies).mockReturnValue({
      movies: page2Movies,
      loading: false,
      totalPages: 5,
      error: undefined,
      refetch: vi.fn(),
    });

    rerender(<HomePage />);

    await waitFor(() => {
      const elements = screen.getAllByText("Popular Movie 1");
      expect(elements).toHaveLength(1);
    });
  });

  it("handles errors gracefully", () => {
    vi.mocked(useMoviesHooks.usePopularMovies).mockReturnValue({
      movies: [],
      loading: true,
      totalPages: 0,
      error: new Error("Failed to load movies"),
      refetch: vi.fn(),
    });
    render(<HomePage />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });
});
