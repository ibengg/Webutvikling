import React, { useEffect, useMemo, useState } from "react";
import "../../index.css";
import "./ProfilePage.css";
import { Navigate, useSearchParams } from "react-router-dom";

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
import type { MyListItem } from "../../types/userMovie";
import UserRating from "../../components/userRating/UserRating";
import { useQuery } from "@apollo/client/react";
import FollowersFollowingModal from "../../components/followersfollowingModal/FollowersFollowingModal";
import {
  GET_USER_PROFILE,
  GET_FOLLOWERS,
  GET_FOLLOWING,
} from "../../graphql/userQueries";

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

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

type Follower = {
  id: string;
  name: string;
  email: string;
};
type Following = {
  id: string;
  name: string;
  email: string;
};

type GetFollowersResult = {
  getFollowers: Follower[];
};
type GetFollowingResult = {
  getFollowing: Following[];
};

type TabType = "saved" | "watched" | "rated";

const ProfilePage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { items } = useUserMovieList();
  const { selectedMovie, openModal, closeModal, loadMovie } = useMovieModal();

  const [searchParams, setSearchParams] = useSearchParams();

  // Modal state
  const modalType = searchParams.get("modal") as
    | "followers"
    | "following"
    | null;
  const isModalOpen = modalType === "followers" || modalType === "following";
  const modalTitle =
    modalType === "followers"
      ? "Followers"
      : modalType === "following"
        ? "Following"
        : "";

  const [modalUsers, setModalUsers] = useState<Follower[] | Following[]>([]);

  const [username, setUsername] = useState(user?.name || "MovieFan");
  const [email, setEmail] = useState(user?.email || "");
  const [favoriteGenre, setFavoriteGenre] = useState("28");
  const [isEditing, setIsEditing] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [activeTab, setActiveTab] = useState<TabType>("saved");

  // --- Fetch followers/following for the logged-in user ---
  const { data: myProfileData } = useQuery<GetUserProfileRes, GetUserProfileVars>(GET_USER_PROFILE, {
    variables: { id: user?.id as string },
    skip: !user?.id,
    fetchPolicy: "cache-first",
  });

  const followersCount = myProfileData?.userProfile.followersCount ?? 0;
  const followingCount = myProfileData?.userProfile.followingCount ?? 0;

  const { data: followersData } = useQuery<GetFollowersResult>(GET_FOLLOWERS, {
    variables: { userId: user?.id },
    skip: !user?.id,
  });

  const { data: followingData } = useQuery<GetFollowingResult>(GET_FOLLOWING, {
    variables: { userId: user?.id },
    skip: !user?.id,
  });

  const handleOpenModal = async (type: "followers" | "following") => {
    setSearchParams({ modal: type });

    if (type === "followers") {
      console.log("Followers data:", followersData);
      setModalUsers(followersData?.getFollowers || []);
    } else if (type === "following") {
      console.log("Followers data:", followingData);
      setModalUsers(followingData?.getFollowing || []);
    }
  };

  const handleCloseModal = () => {
    setSearchParams({});
    setModalUsers([]);
  };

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
    for (const m of movies) {
      const key = typeof m.tmdbId === "number" ? m.tmdbId : Number(m.id);
      if (Number.isFinite(key)) map.set(key, m);
    }
    return map;
  }, [movies]);

  const itemToCard = useMemo(
    () =>
      (i: MyListItem): MovieCardProps | null => {
        const m = byId.get(i.tmdbId);
        if (!m) return null;
        
        return {
          id: String(i.tmdbId),
          title: m.title,
          year: m.release_date
            ? String(new Date(m.release_date).getFullYear())
            : "N/A",
          cover: m.poster_path ? `${TMDB_IMG}${m.poster_path}` : null,
        };
      },
    [byId]
  );

  const currentCards = useMemo(() => {
    const src =
      activeTab === "saved" ? saved : activeTab === "watched" ? watched : rated;
    return src.map(itemToCard).filter(Boolean) as MovieCardProps[];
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
          <div
            className="stat-card"
            onClick={() => handleOpenModal("followers")}
          >
            <div className="stat-number">{followersCount}</div>
            <div className="stat-label">Followers</div>
          </div>
          <div
            className="stat-card"
            onClick={() => handleOpenModal("following")}
          >
            <div className="stat-number">{followingCount}</div>
            <div className="stat-label">Following</div>
          </div>
        </div>

        {isModalOpen && (
          <FollowersFollowingModal
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            title={modalTitle}
            users={modalUsers}
          />
        )}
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
          onClick={() => setActiveTab("saved")}
        >
          Saved ({saved.length})
        </button>
        <button
          className={`tab-button ${activeTab === "watched" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("watched")}
        >
          Watched ({watched.length})
        </button>
        <button
          className={`tab-button ${activeTab === "rated" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("rated")}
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
          <div className="movie-modal">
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
          </div>
        )}
      </ModalLayout>
    </div>
  );
};

export default ProfilePage;
