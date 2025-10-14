import React, { useEffect, useMemo, useState } from "react";
import "../../index.css";
import "./ProfilePage.css";
import { type MovieCardProps } from "../../components/movieCard/MovieCard";
import MovieCardsWithActions from "../../components/movieCard/MovieCardsWithActions";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import InputField from "../../components/inputfield/InputField";
import BasicButton from "../../components/button/BasicButton";
import BasicDropdown from "../../components/dropdown/BasicDropdown";
import { useAuth } from "../../context/AuthProvider";
import { Navigate } from "react-router-dom";
import { useMovieModal } from "../../hooks/useMovieModal";
import { useUserMovieList } from "../../context/UserMovieListProvider";
import { useMoviesByIds, type Movie } from "../../hooks/useMovies";
import { toCard } from "../../utils/mapToCard";
import type { MyListItem } from "../../types/userMovie";

type TabType = "saved" | "watched" | "rated";

const ProfilePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { items } = useUserMovieList();
  const { selectedMovie, openModal, closeModal, loadMovie } = useMovieModal();

  if (!isAuthenticated) return <Navigate to="/login" />;

  // demo profile fields
  const [username, setUsername] = useState("MovieFan123");
  const [email, setEmail] = useState("moviefan@example.com");
  const [favoriteGenre, setFavoriteGenre] = useState("28");
  const [isEditing, setIsEditing] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("saved");


  // Kategorier fra provider-items
  const saved   = useMemo<MyListItem[]>(() => items.filter(i => i.status === "WISHLIST"), [items]);
  const watched = useMemo<MyListItem[]>(() => items.filter(i => i.status === "WATCHED"), [items]);
  const rated   = useMemo<MyListItem[]>(() => items.filter(i => i.rating != null), [items]);

  // Hent TMDb‐id’er
  const tmdbIds = useMemo<number[]>(
    () => Array.from(new Set(items.map(i => i.tmdbId))),
    [items]
  );

  // Hent filmdata (samme shape som HomePage)
  const { fetchByIds, movies, loading: moviesLoading } = useMoviesByIds();
  useEffect(() => {
    if (tmdbIds.length) fetchByIds(tmdbIds);
  }, [tmdbIds, fetchByIds]);

  // index for lookup
  const byId = useMemo(() => {
    const map = new Map<number, Movie>();
    for (const m of movies) map.set(Number(m.id), m);
    return map;
  }, [movies]);

  // itemToCard – typ parameter
  const itemToCard = (i: MyListItem): MovieCardProps | null => {
    const m = byId.get(i.tmdbId);
    return m ? toCard(m) : null;
  };

  const currentCards = useMemo(() => {
    const src = activeTab === "saved" ? saved : activeTab === "watched" ? watched : rated;
    return src.map(itemToCard).filter(Boolean) as ReturnType<typeof toCard>[];
  }, [activeTab, saved, watched, rated, byId]);

  const validateEmail = (v: string) =>
    setEmailError(v && !v.includes("@") ? "Ugyldig e-postadresse" : "");
  const handleSave = () => { if (!emailError && username && email) setIsEditing(false); };
  const handleCancel = () => {
    setIsEditing(false);
    setUsername("MovieFan123");
    setEmail("moviefan@example.com");
    setFavoriteGenre("28");
    setEmailError("");
  };

  const busy = moviesLoading;

  return (
    <div className="profile-page">
      <div className="profile-hero">
        {/* avatar omitted for brevity */}
        <div className="profile-hero-info">
          <h1>{username}</h1>
          <p>{email}</p>
          <BasicButton onClick={() => setIsEditing(!isEditing)} variant="primary" size="small" className="edit-profile-btn">
            {isEditing ? "Cancel" : "Edit Profile"}
          </BasicButton>
        </div>

        <div className="stats-container">
          <div className="stat-card"><div className="stat-number">{watched.length}</div><div className="stat-label">Movies Watched</div></div>
          <div className="stat-card"><div className="stat-number">{saved.length}</div><div className="stat-label">Movies Saved</div></div>
          <div className="stat-card"><div className="stat-number">{rated.length}</div><div className="stat-label">Movies Rated</div></div>
        </div>
      </div>

      {isEditing && (
        <div className="edit-profile-section">
          <h2>Edit Profile</h2>
          <div className="profile-form">
            <InputField value={username} onChange={setUsername} label="Username" required />
            <InputField value={email} onChange={setEmail} onBlur={validateEmail} type="email" label="E-mail" required error={emailError}/>
            <BasicDropdown
              options={[
                { value: "28", label: "Action" }, { value: "12", label: "Adventure" },
                { value: "16", label: "Animation" }, { value: "35", label: "Comedy" },
                { value: "18", label: "Drama" }, { value: "27", label: "Horror" },
                { value: "10749", label: "Romance" }, { value: "878", label: "Science Fiction" },
              ]}
              value={favoriteGenre}
              onChange={setFavoriteGenre}
              placeholder="Choose your favorite genre"
              className="genre-dropdown"
            />
            <div className="profile-actions">
              <BasicButton onClick={handleSave} variant="primary" size="medium">Save Changes</BasicButton>
              <BasicButton onClick={handleCancel} variant="primary" size="medium">Cancel</BasicButton>
            </div>
          </div>
        </div>
      )}

      <div className="tab-navigation">
        <button className={`tab-button ${activeTab === "saved" ? "tab-button--active" : ""}`} onClick={() => setActiveTab("saved")}>Saved</button>
        <button className={`tab-button ${activeTab === "watched" ? "tab-button--active" : ""}`} onClick={() => setActiveTab("watched")}>Watched</button>
        <button className={`tab-button ${activeTab === "rated" ? "tab-button--active" : ""}`} onClick={() => setActiveTab("rated")}>Rated</button>
      </div>

      <div className="movies-section">
        {busy && currentCards.length === 0 ? (
          <p className="no-movies">Loading your movies…</p>
        ) : currentCards.length > 0 ? (
          <div className="movie-grid">
            <MovieCardsWithActions items={currentCards} onCardClick={openModal} />
          </div>
        ) : (
          <p className="no-movies">No movies in this category yet.</p>
        )}
      </div>

      <ModalLayout open={!!selectedMovie} onClose={closeModal} ariaLabel="Movie Details">
        {selectedMovie && (
          <MovieDetails
            key={selectedMovie}
            movieId={selectedMovie}
            loadMovie={loadMovie}
          />
        )}
      </ModalLayout>
    </div>
  );
};

export default ProfilePage;
