import { useQuery } from "@apollo/client/react";
import { gql } from "@apollo/client/core";

// Define types for the response
interface Movie {
  id: number;
  title: string;
  overview: string;
  vote_average: number;
  release_date: string;
  poster_path: string;
}

interface MovieResponse {
  popularMovies: {
    page: number;
    total_results: number;
    results: Movie[];
  };
}

// GraphQL query
const GET_POPULAR_MOVIES = gql`
  query GetPopularMovies($page: Int) {
    popularMovies(page: $page) {
      page
      total_results
      total_pages
      results {
        id
        title
        overview
        vote_average
        release_date
        poster_path
      }
    }
  }
`;

export default function MovieTest() {
  const { data, loading, error } = useQuery<MovieResponse>(GET_POPULAR_MOVIES, {
    variables: { page: 1 },
  });

  if (loading) return <div>Loading movies...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error.message}</div>;

  return (
    <div style={{ padding: "20px", fontFamily: "system-ui" }}>
      <h1>🎬 Popular Movies (Mock Data)</h1>
      <p style={{ color: "#666", marginBottom: "20px" }}>
        Total results: {data?.popularMovies.total_results} | Page:{" "}
        {data?.popularMovies.page}
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          gap: "20px",
        }}
      >
        {data?.popularMovies.results.map((movie) => (
          <div
            key={movie.id}
            style={{
              border: "1px solid #ddd",
              borderRadius: "8px",
              padding: "15px",
              backgroundColor: "#f9f9f9",
            }}
          >
            <h3 style={{ marginTop: 0, color: "#333" }}>{movie.title}</h3>
            <p style={{ fontSize: "14px", color: "#666", lineHeight: 1.5 }}>
              {movie.overview.length > 150
                ? movie.overview.substring(0, 150) + "..."
                : movie.overview}
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "10px",
                fontSize: "13px",
                color: "#888",
              }}
            >
              <span>⭐ {movie.vote_average}/10</span>
              <span>📅 {new Date(movie.release_date).getFullYear()}</span>
            </div>
            {movie.poster_path && (
              <div
                style={{
                  marginTop: "10px",
                  fontSize: "11px",
                  color: "#aaa",
                  fontStyle: "italic",
                }}
              >
                Poster: {movie.poster_path}
              </div>
            )}
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: "40px",
          padding: "20px",
          backgroundColor: "#e8f4fd",
          borderRadius: "8px",
          border: "1px solid #bee5ff",
        }}
      >
        <h3 style={{ marginTop: 0 }}>📝 Other Available Queries:</h3>
        <ul style={{ lineHeight: 1.8 }}>
          <li>
            <code>topRatedMovies(page: Int)</code> - Get top rated movies
          </li>
          <li>
            <code>nowPlayingMovies(page: Int)</code> - Get now playing movies
          </li>
          <li>
            <code>upcomingMovies(page: Int)</code> - Get upcoming movies
          </li>
          <li>
            <code>searchMovies(query: String!, page: Int)</code> - Search movies
          </li>
          <li>
            <code>movieDetails(id: Int!)</code> - Get detailed info for a movie
          </li>
          <li>
            <code>moviesByGenre(genreId: Int!, page: Int)</code> - Filter by
            genre
          </li>
          <li>
            <code>discoverMovies(...filters)</code> - Advanced filtering
          </li>
        </ul>
      </div>
    </div>
  );
}
