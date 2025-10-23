// frontend/src/pages/userprofile/UserProfile.tsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import "../profilePage/ProfilePage.css";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client/react";

import { useAuth } from "../../context/AuthProvider";
import { useUserMovieList } from "../../context/UserMovieListProvider";
import { useMoviesByIds, type Movie } from "../../hooks/useMovies";
import { useMovieModal } from "../../hooks/useMovieModal";

import { toCard } from "../../utils/mapToCard";
import type { MyListItem } from "../../types/userMovie";
import { type MovieCardProps } from "../../components/movieCard/MovieCard";
import MovieCardsWithActions from "../../components/movieCard/MovieCardsWithActions";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import BasicButton from "../../components/button/BasicButton";

import { GET_USER_PROFILE, USER_LIST } from "../../graphql/userQueries";

// ---------- GraphQL result types ----------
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

type UserMovieStatus = "WATCHED" | "WISHLIST";

type UserListItem = {
  tmdbId: number;
  status: UserMovieStatus;
  rating?: number | null;
  review?: string | null;
  watchedAt?: string | null;
  createdAt?: string;
};

type UserListVars = {
  userId: string;
  status?: UserMovieStatus;
  limit?: number;
  cursor?: string | null;
};

type UserListRes = {
  userList: {
    items: UserListItem[];
    nextCursor?: string | null;
  };
};

type TabType = "saved" | "watched" | "rated";

const UserProfile: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  // Hent offentlig profilinfo
  const {
    data: profileData,
    loading: profileLoading,
    error: profileError,
  } = useQuery<GetUserProfileRes, GetUserProfileVars>(GET_USER_PROFILE, {
    variables: { id: userId as string },
    skip: !userId,
    fetchPolicy: "cache-first",
  });

  // Hent målbrukerens filmer
  const {
    data: listData,
    loading: listLoading,
    error: listError,
  } = useQuery<UserListRes, UserListVars>(USER_LIST, {
    variables: { userId: userId as string, limit: 300 },
    skip: !userId,
    fetchPolicy: "cache-first",
  });

  // Hent TMDb-detaljer for målbrukerens filmer for fine kort
  const targetTmdbIds = useMemo<number[]>(
    () =>
      Array.from(
        new Set((listData?.userList.items ?? []).map((i) => i.tmdbId)),
      ),
    [listData],
  );

  const { fetchByIds, movies, loading: moviesLoading } = useMoviesByIds();
  useEffect(() => {
    if (targetTmdbIds.length) fetchByIds(targetTmdbIds);
  }, [targetTmdbIds, fetchByIds]);

  const byId = useMemo(() => {
    const map = new Map<number, Movie>();
    for (const m of movies) map.set(Number(m.id), m);
    return map;
  }, [movies]);

  // Din (innloggede) liste — brukes KUN til å sette checkbox-tilstand
  const { items: myItems } = useUserMovieList();

  const myByTmdb = useMemo(() => {
    const map = new Map<number, MyListItem>();
    for (const it of myItems) map.set(it.tmdbId, it);
    return map;
  }, [myItems]);

  // Filtrer målbrukerens filmer til fanene
  const saved = useMemo(
    () =>
      (listData?.userList.items ?? []).filter((i) => i.status === "WISHLIST"),
    [listData],
  );
  const watched = useMemo(
    () =>
      (listData?.userList.items ?? []).filter((i) => i.status === "WATCHED"),
    [listData],
  );
  const rated = useMemo(
    () => (listData?.userList.items ?? []).filter((i) => i.rating != null),
    [listData],
  );

  // Map målbrukerens item -> MovieCardProps (checkbox følger MIN liste, og alt er låst)
  const toReadonlyCard = useCallback(
    (i: UserListItem): MovieCardProps | null => {
      const m = byId.get(i.tmdbId);
      if (!m) return null;

      const base = toCard(m);
      const mine = myByTmdb.get(i.tmdbId);
      const isWishlisted = mine?.status === "WISHLIST";
      const isWatched = mine?.status === "WATCHED";

      return {
        ...base,
        // Tilpass feltnavn til dine faktiske kort-props hvis de heter noe annet:
        // @ts-expect-error - prosjektspesifikke props
        isWishlisted,
        isWatched,
        readOnly: true, // lås avkrysningsbokser/knapper
      };
    },
    [byId, myByTmdb],
  );

  const [activeTab, setActiveTab] = useState<TabType>("saved");

  const currentCards = useMemo(() => {
    const src =
      activeTab === "saved" ? saved : activeTab === "watched" ? watched : rated;
    return src.map(toReadonlyCard).filter(Boolean) as MovieCardProps[];
  }, [activeTab, saved, watched, rated, toReadonlyCard]);

  const { selectedMovie, openModal, closeModal, loadMovie } = useMovieModal();

  // Busy / error
  const busy = profileLoading || listLoading || moviesLoading;
  const fatalError = profileError?.message || listError?.message;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const displayName =
    profileData?.userProfile.user.name ||
    profileData?.userProfile.user.email?.split("@")[0] ||
    "Unknown User";

  const email = profileData?.userProfile.user.email || "";

  const watchedCount = watched.length;
  const savedCount = saved.length;
  const ratedCount = rated.length;

  return (
    <div className="profile-page">
      <div className="profile-back">
        <BasicButton
          onClick={() => navigate("/users")}
          variant="primary"
          size="small"
          className="profile-back-btn"
        >
          &larr; Back
        </BasicButton>
      </div>
      <div className="profile-hero">
        <div className="profile-hero-info">
          <h1>{displayName}</h1>
          <p>{email}</p>
        </div>

        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-number">
              {profileLoading
                ? "…"
                : (profileData?.userProfile.followersCount ?? 0)}
            </div>
            <div className="stat-label">Followers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{watchedCount}</div>
            <div className="stat-label">Movies Watched</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{savedCount}</div>
            <div className="stat-label">Movies Saved</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{ratedCount}</div>
            <div className="stat-label">Movies Rated</div>
          </div>
        </div>
      </div>

      <div className="tab-navigation">
        <button
          className={`tab-button ${activeTab === "saved" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("saved")}
        >
          Saved
        </button>
        <button
          className={`tab-button ${activeTab === "watched" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("watched")}
        >
          Watched
        </button>
        <button
          className={`tab-button ${activeTab === "rated" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("rated")}
        >
          Rated
        </button>
      </div>

      <div className="movies-section">
        {fatalError ? (
          <p className="no-movies">Failed to load profile: {fatalError}</p>
        ) : busy && currentCards.length === 0 ? (
          <p className="no-movies">Loading user’s movies…</p>
        ) : currentCards.length > 0 ? (
          <div className="movie-grid">
            <MovieCardsWithActions
              items={currentCards}
              onCardClick={(id) => openModal(id)}
              // Viktig: lås handlinger på andres profil
              // @ts-expect-error - tilpass til dine faktiske props
              readOnly
              disableAllActions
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

export default UserProfile;
