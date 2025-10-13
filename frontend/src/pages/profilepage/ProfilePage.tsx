import React, { useState } from "react";
import "../../index.css";
import "./ProfilePage.css";
import MovieCard, {
  type MovieCardProps,
} from "../../components/movieCard/MovieCard";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import InputField from "../../components/inputfield/InputField";
import BasicButton from "../../components/button/BasicButton";
import BasicDropdown from "../../components/dropdown/BasicDropdown";
import { useAuth } from "../../context/AuthProvider";
import { Navigate } from "react-router-dom";
import { useMovieModal } from "../../hooks/useMovieModal";

// Dummy data for favorite movies
const dummySavedMovies: MovieCardProps[] = [
  {
    id: "1",
    title: "The Shawshank Redemption",
    year: "1994",
    cover: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
  },
  {
    id: "2",
    title: "The Godfather",
    year: "1972",
    cover: "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
  },
  {
    id: "3",
    title: "The Dark Knight",
    year: "2008",
    cover: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
  },
];

const dummyWatchedMovies: MovieCardProps[] = [
  {
    id: "4",
    title: "Pulp Fiction",
    year: "1994",
    cover: "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
  },
  {
    id: "1",
    title: "The Shawshank Redemption",
    year: "1994",
    cover: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
  },
  {
    id: "5",
    title: "Forrest Gump",
    year: "1994",
    cover: "https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
  },
  {
    id: "6",
    title: "Inception",
    year: "2010",
    cover: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  },
  {
    id: "7",
    title: "Interstellar",
    year: "2014",
    cover: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  },
  {
    id: "8",
    title: "The Matrix",
    year: "1999",
    cover: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
  },
];

const dummyRatedMovies: MovieCardProps[] = [
  {
    id: "9",
    title: "Fight Club",
    year: "1999",
    cover: "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
  },
  {
    id: "10",
    title: "Goodfellas",
    year: "1990",
    cover: "https://image.tmdb.org/t/p/w500/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg",
  },
];

type TabType = "saved" | "watched" | "rated";

const ProfilePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  
  const {
    selectedMovie,
    movieStates,
    openModal,
    closeModal,
    loadMovie,
    handleWatchedToggle,
    handleWantToWatchToggle,
  } = useMovieModal();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const [username, setUsername] = useState("MovieFan123");
  const [email, setEmail] = useState("moviefan@example.com");
  const [favoriteGenre, setFavoriteGenre] = useState("28");

  const [savedMovies] = useState<MovieCardProps[]>(dummySavedMovies);
  const [watchedMovies] = useState<MovieCardProps[]>(dummyWatchedMovies);
  const [ratedMovies] = useState<MovieCardProps[]>(dummyRatedMovies);

  const [activeTab, setActiveTab] = useState<TabType>("saved");
  const [isEditing, setIsEditing] = useState(false);
  const [emailError, setEmailError] = useState("");

  const validateEmail = (value: string) => {
    if (value && !value.includes("@")) {
      setEmailError("Ugyldig e-postadresse");
    } else {
      setEmailError("");
    }
  };

  const handleSave = () => {
    if (!emailError && username && email) {
      setIsEditing(false);
      console.log("Profile saved:", { username, email, favoriteGenre });
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setUsername("MovieFan123");
    setEmail("moviefan@example.com");
    setFavoriteGenre("28");
    setEmailError("");
  };

  const getCurrentMovies = () => {
    switch (activeTab) {
      case "saved":
        return savedMovies;
      case "watched":
        return watchedMovies;
      case "rated":
        return ratedMovies;
      default:
        return [];
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-hero">
        <div className="profile-avatar">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <circle
              cx="40"
              cy="40"
              r="40"
              fill="var(--color-primary)"
              opacity="0.2"
            />
            <path
              d="M40 40C48.2843 40 55 33.2843 55 25C55 16.7157 48.2843 10 40 10C31.7157 10 25 16.7157 25 25C25 33.2843 31.7157 40 40 40Z"
              fill="var(--color-primary)"
            />
            <path
              d="M15 65C15 53.9543 23.9543 45 35 45H45C56.0457 45 65 53.9543 65 65V70H15V65Z"
              fill="var(--color-primary)"
            />
          </svg>
        </div>
        <div className="profile-hero-info">
          <h1>{username}</h1>
          <p>{email}</p>
          <BasicButton
            onClick={() => setIsEditing(!isEditing)}
            variant="primary"
            size="small"
            className="edit-profile-btn"
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </BasicButton>
        </div>
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-number">{watchedMovies.length}</div>
            <div className="stat-label">Movies Watched</div>
          </div>

          <div className="stat-card">
            <div className="stat-number">{savedMovies.length}</div>
            <div className="stat-label">Movies Saved</div>
          </div>

          <div className="stat-card">
            <div className="stat-number">{ratedMovies.length}</div>
            <div className="stat-label">Movies Rated</div>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="edit-profile-section">
          <h2>Edit Profile</h2>
          <div className="profile-form">
            <InputField
              value={username}
              onChange={setUsername}
              label="Username"
              placeholder="Enter username..."
              required
            />

            <InputField
              value={email}
              onChange={setEmail}
              onBlur={validateEmail}
              type="email"
              label="E-mail"
              placeholder="your@email.com"
              required
              error={emailError}
            />

            <BasicDropdown
              options={[
                { value: "28", label: "Action" },
                { value: "12", label: "Adventure" },
                { value: "16", label: "Animation" },
                { value: "35", label: "Comedy" },
                { value: "18", label: "Drama" },
                { value: "27", label: "Horror" },
                { value: "10749", label: "Romance" },
                { value: "878", label: "Science Fiction" },
              ]}
              value={favoriteGenre}
              onChange={setFavoriteGenre}
              placeholder="Choose your favorite genre"
              className="genre-dropdown"
            />

            <div className="profile-actions">
              <BasicButton onClick={handleSave} variant="primary" size="medium">
                Save Changes
              </BasicButton>
              <BasicButton
                onClick={handleCancel}
                variant="primary"
                size="medium"
              >
                Cancel
              </BasicButton>
            </div>
          </div>
        </div>
      )}

      <div className="tab-navigation">
        <button
          className={`tab-button ${
            activeTab === "saved" ? "tab-button--active" : ""
          }`}
          onClick={() => setActiveTab("saved")}
        >
          Saved
        </button>
        <button
          className={`tab-button ${
            activeTab === "watched" ? "tab-button--active" : ""
          }`}
          onClick={() => setActiveTab("watched")}
        >
          Watched
        </button>
        <button
          className={`tab-button ${
            activeTab === "rated" ? "tab-button--active" : ""
          }`}
          onClick={() => setActiveTab("rated")}
        >
          Rated
        </button>
      </div>

      <div className="movies-section">
        {getCurrentMovies().length > 0 ? (
          <div className="movie-grid">
            {getCurrentMovies().map((movie) => (
              <MovieCard
                key={movie.id}
                {...movie}
                onClick={openModal}
                watched={movieStates[movie.id]?.watched ?? false}
                wantToWatch={movieStates[movie.id]?.wantToWatch ?? false}
                onWatchedToggle={handleWatchedToggle}
                onWantToWatchToggle={handleWantToWatchToggle}
              />
            ))}
          </div>
        ) : (
          <p className="no-movies">No movies in this category yet.</p>
        )}
      </div>

      <ModalLayout
        open={!!selectedMovie}
        onClose={closeModal}
        ariaLabel="Movie Details"
      >
        {selectedMovie && (
          <MovieDetails
            key={`${selectedMovie}-${movieStates[selectedMovie]?.watched}-${movieStates[selectedMovie]?.wantToWatch}`}
            movieId={selectedMovie}
            loadMovie={loadMovie}
            onWatchedToggle={handleWatchedToggle}
            onWantToWatchToggle={handleWantToWatchToggle}
          />
        )}
      </ModalLayout>
    </div>
  );
};

export default ProfilePage;