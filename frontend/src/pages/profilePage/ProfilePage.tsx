import React, { useEffect, useMemo, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import "../../index.css";
import "./ProfilePage.css";

import { type MovieCardProps } from "../../components/movieCard/MovieCard";
import MovieCardsWithActions from "../../components/movieCard/MovieCardsWithActions";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import InputField from "../../components/inputfield/InputField";
import BasicButton from "../../components/button/BasicButton";
import BasicDropdown from "../../components/dropdown/BasicDropdown";

import { useAuth } from "../../context/authContext";
import { useUserMovieList } from "../../context/userMovieListContext";
import { useMovieModal } from "../../hooks/useMovieModal";
import { useMoviesByIds, type Movie } from "../../hooks/useMovies";
import { toCard } from "../../utils/mapToCard";
import type { MyListItem } from "../../types/userMovie";
import UserRating from "../../components/userRating/UserRating";
import { useQuery } from "@apollo/client/react";
import { GET_USER_PROFILE } from "../../graphql/userQueries";

// --- GraphQL types ---
type GetUserProfileVars = { id: string };
type GetUserProfileRes = {
  userProfile: {
    user: {
      id: string;
      email: string | null;
      name: string | null;
      createdAt: string;
    };
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
  };
};

type TabType = "saved" | "watched" | "rated";

const ProfilePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { items } = useUserMovieList();
  const { selectedMovie, openModal, closeModal, loadMovie } = useMovieModal();
  
  // URL params for persistence
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize activeTab from URL or default to "saved"
  const getInitialTab = (): TabType => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "saved" || tabParam === "watched" || tabParam === "rated") {
      return tabParam;
    }
    return "saved";
  };

  const [username, setUsername] = useState(user?.name || "MovieFan");
  const [email, setEmail] = useState(user?.email || "");
  const [favoriteGenre, setFavoriteGenre] = useState("28");
  const [isEditing, setIsEditing] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>(getInitialTab());

  // --- Fetch followers/following for the logged-in user ---
  const {
    data: myProfileData,
    loading: myProfileLoading,
    error: myProfileError,
  } = useQuery<GetUserProfileRes, GetUserProfileVars>(GET_USER_PROFILE, {
    variables: { id: user?.id as string },
    skip: !user?.id,
    fetchPolicy: "cache-first",
  });

  const followersCount = myProfileData?.userProfile.followersCount ?? 0;
  const followingCount = myProfileData?.userProfile.followingCount ?? 0;

  // Sync URL with tab state
  useEffect(() => {
    const params = new URLSearchParams();
    
    // Only add tab parameter if it's not the default
    if (activeTab !== "saved") {
      params.set("tab", activeTab);
    }
    
    setSearchParams(params, { replace: true });
  }, [activeTab, setSearchParams]);

  useEffect(() => {
    if (user) {
      setUsername(user.name || user.email?.split("@")[0] || "Unknown");
      setEmail(user.email || "");
    }
  }, [user]);

  const saved = useMemo<MyListItem[]>(
    () => items.filter((i) => i.status === "WISHLIST"),
    [items]
  );
  const watched = useMemo<MyListItem[]>(
    () => items.filter((i) => i.status === "WATCHED"),
    [items]
  );
  const rated = useMemo<MyListItem[]>(
    () => items.filter((i) => i.rating != null),
    [items]
  );

  const tmdbIds = useMemo<number[]>(
    () => Array.from(new Set(items.map((i) => i.tmdbId))),
    [items]
  );

  const { fetchByIds, movies, loading: moviesLoading } = useMoviesByIds();

  useEffect(() => {
    if (tmdbIds.length) fetchByIds(tmdbIds);
  }, [tmdbIds, fetchByIds]);

  const byId = useMemo(() => {
    const map = new Map<number, Movie>();
    for (const m of movies) map.set(Number(m.id), m);
    return map;
  }, [movies]);

  const itemToCard = useMemo(
    () =>
      (i: MyListItem): MovieCardProps | null => {
        const m = byId.get(i.tmdbId);
        return m ? toCard(m) : null;
      },
    [byId]
  );

  const currentCards = useMemo(() => {
    const src =
      activeTab === "saved" ? saved : activeTab === "watched" ? watched : rated;
    return src.map(itemToCard).filter(Boolean) as ReturnType<typeof toCard>[];
  }, [activeTab, saved, watched, rated, itemToCard]);

  const validateEmail = (v: string) =>
    setEmailError(v && !v.includes("@") ? "Invalid email address" : "");

  const handleSave = async () => {
    if (!emailError && username && email) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setUsername(user?.name || user?.email?.split("@")[0] || "Unknown");
    setEmail(user?.email || "");
    setFavoriteGenre("28");
    setEmailError("");
  };

  // Handle tab changes
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };

  const busy = moviesLoading;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="profile-page">
      <div className="profile-hero">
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
            <div className="stat-number">
              {myProfileError ? "!" : myProfileLoading ? "…" : followersCount}
            </div>
            <div className="stat-label">Followers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">
              {myProfileError ? "!" : myProfileLoading ? "…" : followingCount}
            </div>
            <div className="stat-label">Following</div>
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
              required
            />
            <InputField
              value={email}
              onChange={setEmail}
              onBlur={validateEmail}
              type="email"
              label="E-mail"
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
          className={`tab-button ${activeTab === "saved" ? "tab-button--active" : ""}`}
          onClick={() => handleTabChange("saved")}
        >
          Saved ({saved.length})
        </button>
        <button
          className={`tab-button ${activeTab === "watched" ? "tab-button--active" : ""}`}
          onClick={() => handleTabChange("watched")}
        >
          Watched ({watched.length})
        </button>
        <button
          className={`tab-button ${activeTab === "rated" ? "tab-button--active" : ""}`}
          onClick={() => handleTabChange("rated")}
        >
          Rated ({rated.length})
        </button>
      </div>

      <div className="movies-section">
        {busy && currentCards.length === 0 ? (
          <p className="no-movies">Loading your movies…</p>
        ) : currentCards.length > 0 ? (
          <div className="movie-grid">
            <MovieCardsWithActions
              items={currentCards}
              onCardClick={openModal}
            />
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
          <>
            <MovieDetails
              key={selectedMovie}
              movieId={selectedMovie}
              loadMovie={loadMovie}
            />
            <UserRating
              movieId={selectedMovie}
              initialRating={0}
              initialReview=""
              onSubmit={(rating, review) =>
                console.log("Submit", selectedMovie, rating, review)
              }
              onDelete={() => console.log("Delete rating for", selectedMovie)}
            />
          </>
        )}
      </ModalLayout>
    </div>
  );
};

export default ProfilePage;
