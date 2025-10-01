import React, { useState } from "react";
import "../../index.css";
import "./ProfilePage.css";
import MovieCard, {
  type MovieCardProps,
} from "../../components/movieCard/MovieCard";
import InputField from "../../components/inputfield/InputField";
import BasicButton from "../../components/button/BasicButton";
import BasicDropdown from "../../components/dropdown/BasicDropdown";

// Dummy data for favorite movies
const dummyFavoriteMovies: MovieCardProps[] = [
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
  {
    id: "4",
    title: "Pulp Fiction",
    year: "1994",
    cover: "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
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
];

const ProfilePage: React.FC = () => {
  // Profile state with dummy data
  const [username, setUsername] = useState("MovieFan123");
  const [email, setEmail] = useState("moviefan@example.com");
  const [favoriteGenre, setFavoriteGenre] = useState("28");
  const [favoriteMovies] = useState<MovieCardProps[]>(dummyFavoriteMovies);

  const [isEditing, setIsEditing] = useState(false);

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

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
      // Here you would typically save to backend
      console.log("Profile saved:", { username, email, favoriteGenre });
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original values if needed
    setUsername("MovieFan123");
    setEmail("moviefan@example.com");
    setFavoriteGenre("28");
    setEmailError("");
  };

  const handleSavePassword = () => {
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match!");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    console.log("Password changed:", { currentPassword, newPassword });

    setIsChangingPassword(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const handleCancelPassword = () => {
    setIsChangingPassword(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const getGenreName = (genreValue: string) => {
    const genres: { [key: string]: string } = {
      "28": "Action",
      "12": "Adventure",
      "16": "Animation",
      "35": "Comedy",
      "18": "Drama",
      "27": "Horror",
      "10749": "Romance",
      "878": "Science Fiction",
    };
    return genres[genreValue] || "Unknown";
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your Profile and Favorite Movies</p>
      </div>

      <div className="profile-content">
        <div className="profile-info">
          <h2>Profile Information</h2>

          {isEditing ? (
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
                placeholder="your@email.no"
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
                <BasicButton
                  onClick={handleSave}
                  variant="primary"
                  size="medium"
                >
                  Save
                </BasicButton>
                <BasicButton
                  onClick={handleCancel}
                  variant="secondary"
                  size="medium"
                >
                  Cancel
                </BasicButton>
              </div>
            </div>
          ) : (
            <div className="profile-display">
              <div className="profile-field">
                <span className="profile-field-label">Username:</span>
                <span className="profile-field-value">{username}</span>
              </div>

              <div className="profile-field">
                <span className="profile-field-label">E-mail:</span>
                <span className="profile-field-value">{email}</span>
              </div>

              <div className="profile-field">
                <span className="profile-field-label">Favorite Genre:</span>
                <span className="profile-field-value">
                  {getGenreName(favoriteGenre)}
                </span>
              </div>

              <BasicButton
                onClick={() => setIsEditing(true)}
                variant="primary"
                size="medium"
              >
                Edit Profile
              </BasicButton>
              <BasicButton onClick={() => setIsChangingPassword(true)} variant="secondary" size="medium">
                Change Password
              </BasicButton>
            </div>
          )}
        </div>
      </div>

      {isChangingPassword && (
        <div className="change-password-section">
          <h2>Change Password</h2>
          <div className="password-form">
            <InputField
              value={currentPassword}
              onChange={setCurrentPassword}
              type="password"
              label="Current Password"
              placeholder="Enter current password..."
              required
            />

            <InputField
              value={newPassword}
              onChange={setNewPassword}
              type="password"
              label="New Password"
              placeholder="Enter new password..."
              required
            />

            <InputField
              value={confirmPassword}
              onChange={setConfirmPassword}
              type="password"
              label="Confirm New Password"
              placeholder="Re-enter new password..."
              required
              error={passwordError}
            />

            <div className="profile-actions">
              <BasicButton onClick={handleSavePassword} variant="primary" size="medium">
                Save Password
              </BasicButton>
              <BasicButton onClick={handleCancelPassword} variant="secondary" size="medium">
                Cancel
              </BasicButton>
            </div>
          </div>
        </div>
      )}

      <div className="favorites-section">
        <h2>My Favorite Movies</h2>
        {favoriteMovies.length > 0 ? (
          <div className="movie-grid">
            {favoriteMovies.map((movie) => (
              <MovieCard key={movie.id} {...movie} />
            ))}
          </div>
        ) : (
          <p className="no-favorites">
            You don't have any favorite movies yet!
          </p>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
