import React, { useCallback, useEffect, useMemo, useState } from "react";
import "../profilePage/ProfilePage.css";
import { useParams, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client/react";

import { useAuth } from "../../context/authContext";
import { useUserMovieList } from "../../context/userMovieListContext";
import { useMoviesByIds, type Movie } from "../../hooks/useMovies";
import { useMovieModal } from "../../hooks/useMovieModal";

import type { MyListItem } from "../../types/userMovie";
import { type MovieCardProps } from "../../components/movieCard/MovieCard";
import MovieCardsWithActions from "../../components/movieCard/MovieCardsWithActions";
import ModalLayout from "../../components/modal/ModalLayout";
import MovieDetails from "../../components/movieDetails/MovieDetails";
import BasicButton from "../../components/button/BasicButton";
import FollowButton from "../../components/button/FollowButton";

import {
  GET_USER_PROFILE,
  USER_LIST,
  FOLLOW_USER,
  UNFOLLOW_USER,
  GET_FOLLOWERS,
  GET_FOLLOWING
} from "../../graphql/userQueries";
import {
  patchProfileCache,
  patchAllSearchUsers,
} from "../../graphql/cacheUtils";
import FollowersFollowingModal from "../../components/followersfollowingModal/FollowersFollowingModal";

const TMDB_IMG = "https://image.tmdb.org/t/p/w500";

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
  const { isAuthenticated, user: me } = useAuth();
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const viewingSelf = me?.id && userId ? me.id === userId : false;
  const [searchParams, setSearchParams] = useSearchParams();

  //Add the FF Modal state
  const modalType = searchParams.get("modal") as "followers" | "following" | null;
  const isModalOpen = modalType === "followers" || modalType === "following";
  const modalTitle =
    modalType === "followers"
      ? "Followers"
      : modalType === "following"
      ? "Following"
      : "";

  const [modalUsers, setModalUsers] = useState<Follower[] | Following[]>([]);

  // Fetch public profileinfo
  const {
    data: profileData,
    loading: profileLoading,
    error: profileError,
  } = useQuery<GetUserProfileRes, GetUserProfileVars>(GET_USER_PROFILE, {
    variables: { id: userId as string },
    skip: !userId,
    fetchPolicy: "cache-first",
  });

  // Fethch followers and following of the target user
  const { data: followersData } = useQuery<GetFollowersResult>(GET_FOLLOWERS, {
    variables: { userId: userId as string },
    skip: !userId,
  });
  
  const { data: followingData } = useQuery<GetFollowingResult>(GET_FOLLOWING, {
    variables: { userId: userId as string },
    skip: !userId,
  });

  // Fetch the movies of the target user
  const {
    data: listData,
    loading: listLoading,
    error: listError,
  } = useQuery<UserListRes, UserListVars>(USER_LIST, {
    variables: { userId: userId as string, limit: 300 },
    skip: !userId,
    fetchPolicy: "cache-first",
  });

  // Fetch TMDb details for the target user’s movies for nicer cards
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
    for (const m of movies) {
      const key = typeof m.tmdbId === "number" ? m.tmdbId : Number(m.id);
      if (Number.isFinite(key)) map.set(key, m);
    }
    return map;
  }, [movies]);

  // Your (logged-in) list — used ONLY to set the checkbox state
  const { items: myItems } = useUserMovieList();

  const myByTmdb = useMemo(() => {
    const map = new Map<number, MyListItem>();
    for (const it of myItems) map.set(it.tmdbId, it);
    return map;
  }, [myItems]);

  // Filter the target user’s movies into tabs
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

  // Map the target user’s item -> MovieCardProps (checkbox follows MY list, and all actions are locked)
  const toReadonlyCard = useCallback(
    (i: UserListItem): MovieCardProps | null => {
      const m = byId.get(i.tmdbId);
      if (!m) return null;

      const mine = myByTmdb.get(i.tmdbId);
      const isWishlisted = mine?.status === "WISHLIST";
      const isWatched = mine?.status === "WATCHED";

      return {
        id: String(i.tmdbId),
        title: m.title,
        year: m.release_date
          ? String(new Date(m.release_date).getFullYear())
          : "N/A",
        cover: m.poster_path ? `${TMDB_IMG}${m.poster_path}` : null,
        // Adjust field names to match your actual card props if they differ:
        // @ts-expect-error - prosjectspesific props
        isWishlisted,
        isWatched,
        readOnly: true, // Lock checkboxes/buttons
      };
    },
    [byId, myByTmdb],
  );

  const [activeTab, setActiveTab] = useState<TabType>("saved");

  const { selectedMovie, openModal, closeModal, loadMovie } = useMovieModal();
  
  const currentCards = useMemo(() => {
    const src =
      activeTab === "saved" ? saved : activeTab === "watched" ? watched : rated;
    return src.map(toReadonlyCard).filter(Boolean) as MovieCardProps[];
  }, [activeTab, saved, watched, rated, toReadonlyCard]);

  // Busy / error
  const busy = profileLoading || listLoading || moviesLoading;
  const fatalError = profileError?.message || listError?.message;

  const displayName =
    profileData?.userProfile.user.name ||
    profileData?.userProfile.user.email?.split("@")[0] ||
    "Unknown User";

  const email = profileData?.userProfile.user.email || "";

  const watchedCount = watched.length;
  const savedCount = saved.length;
  const ratedCount = rated.length;

  const followersCount = profileData?.userProfile.followersCount ?? 0;
  const followingCount = profileData?.userProfile.followingCount ?? 0;
  const isFollowing = profileData?.userProfile.isFollowing ?? false;

  // --- FOLLOW / UNFOLLOW mutations ---
  const [follow, { loading: followLoading }] = useMutation(FOLLOW_USER, {
    optimisticResponse: () => ({
      followUser: {
        __typename: "UserSearchResult",
        user: { __typename: "User", id: userId as string },
        followersCount: (followersCount ?? 0) + 1,
        isFollowing: true,
      },
    }),
    update: (cache) => {
      // Update profile
      patchProfileCache(cache, userId as string, {
        followersCount: Math.max(0, (followersCount ?? 0) + 1),
        isFollowing: true,
      });
      // Update EVERY cachede searches
      patchAllSearchUsers(cache, userId as string, {
        followersCount: Math.max(0, (followersCount ?? 0) + 1),
        isFollowing: true,
      });
    },
  });

  const [unfollow, { loading: unfollowLoading }] = useMutation(UNFOLLOW_USER, {
    optimisticResponse: () => ({
      unfollowUser: {
        __typename: "UserSearchResult",
        user: { __typename: "User", id: userId as string },
        followersCount: Math.max(0, (followersCount ?? 0) - 1),
        isFollowing: false,
      },
    }),
    update: (cache) => {
      // Update profile
      patchProfileCache(cache, userId as string, {
        followersCount: Math.max(0, (followersCount ?? 0) - 1),
        isFollowing: false,
      });
      // Update EVERY cachede search
      patchAllSearchUsers(cache, userId as string, {
        followersCount: Math.max(0, (followersCount ?? 0) - 1),
        isFollowing: false,
      });
    },
  });

  const handleToggleFollow = async (nextState: boolean) => {
    if (!userId || viewingSelf) return;
    if (nextState) {
      await follow({ variables: { followingId: userId } });
    } else {
      await unfollow({ variables: { followingId: userId } });
    }
  };

  // Handle opening and closing the FF modal
  const handleOpenModal = async (type: "followers" | "following") => {
    setSearchParams({ modal: type });
  
    if (type === "followers") {
      console.log("Followers data:", followersData);
      setModalUsers(followersData?.getFollowers || []);
    } else if (type === "following") {
      console.log("Following data:", followingData);
      setModalUsers(followingData?.getFollowing || []);
    }
  };
  
  const handleCloseModal = () => {
    setSearchParams({});
    setModalUsers([]);
  };


  return !isAuthenticated ? (
    <Navigate to="/login" replace />
  ) : (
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
          <FollowButton
            className="profile-follow-btn"
            initialFollowState={isFollowing}
            onToggle={handleToggleFollow}
            disabled={
              viewingSelf || profileLoading || followLoading || unfollowLoading
            }
          />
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

      <div className="tab-navigation">
        <button
          className={`tab-button ${activeTab === "saved" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("saved")}
        >
          Saved ({savedCount})
        </button>

        <button
          className={`tab-button ${activeTab === "watched" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("watched")}
        >
          Watched ({watchedCount})
        </button>

        <button
          className={`tab-button ${activeTab === "rated" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("rated")}
        >
          Rated ({ratedCount})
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
              // Important: Lock actions on other users’ profiles
              // @ts-expect-error - adjust to match your actual props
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
