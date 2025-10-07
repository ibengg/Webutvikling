import { MockMovieService } from "../services/MockMovieService";
import { Genre } from "../models/Movie";

export const mockMovieService = new MockMovieService();

// Helper to get mock movies for testing
export const getMockMovies = async () => {
  const response = await mockMovieService.getPopularMovies(1);
  return response.results;
};

// Additional mock data for testing other features
export const mockGenres: Genre[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 878, name: "Science Fiction" },
  { id: 53, name: "Thriller" },
  { id: 36, name: "History" },
];

// Mock users for future auth testing
export const mockUsers = [
  {
    id: "user-1",
    email: "test@example.com",
    username: "testuser",
    password_hash: "$2a$10$YourHashedPasswordHere",
    created_at: new Date("2023-01-01"),
  },
  {
    id: "user-2",
    email: "john@example.com",
    username: "johnJohnson",
    password_hash: "$2a$10$AnotherHashedPassword",
    created_at: new Date("2023-02-01"),
  },
];

// Mock ratings for future user feature testing
export const mockRatings = [
  {
    id: "rating-1",
    user_id: "user-1",
    movie_id: 1,
    rating: 9.0,
    review: "Absolute cinema.",
    created_at: new Date("2023-03-01"),
  },
  {
    id: "rating-2",
    user_id: "user-2",
    movie_id: 1,
    rating: 8.5,
    review: "One of the best movies ever made.",
    created_at: new Date("2023-03-02"),
  },
];

// Pagination helper
export const paginateMockData = <T>(
  data: T[],
  page: number = 1,
  limit: number = 20,
) => {
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    page,
    results: data.slice(start, end),
    total_results: data.length,
    total_pages: Math.ceil(data.length / limit),
  };
};
