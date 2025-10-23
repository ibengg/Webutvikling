// frontend/src/pages/findUsers/FindUsers.tsx
import React from "react";
import { useMutation } from "@apollo/client/react";
import {
  FOLLOW_USER,
  UNFOLLOW_USER,
  SEARCH_USERS,
} from "../../graphql/userQueries";
import SearchField from "../../components/searchfield/SearchField";
import UserResultCard from "../../components/userResultCard/UserResultCard";
import { useNavigate } from "react-router-dom";
import "../../index.css";
import "./FindUsers.css";
import { useUserSearch, type UserRow } from "../../hooks/useUserSearch";

// --- Typer for mutation-resultater og variabler ---
type GqlUserLite = { __typename?: "User"; id: string };

type GqlUserSearchResult = {
  __typename?: "UserSearchResult";
  user: GqlUserLite;
  followersCount: number;
  isFollowing: boolean;
};

type FollowMutationData = { followUser: GqlUserSearchResult };
type FollowMutationVars = { followingId: string };

type UnfollowMutationData = { unfollowUser: GqlUserSearchResult };
type UnfollowMutationVars = { followingId: string };

const FindUsers: React.FC = () => {
  const navigate = useNavigate();
  const { term, setTerm, results, apiLoading, visualLoading, searchNow } =
    useUserSearch("");

  // Variablene som brukes i search-queryen (for cache-oppdatering)
  const queryVars = { query: term.trim(), limit: 20 };

  // Hjelpefunksjon: patch én rad i SearchUsers-responsen i Apollo-cache
  const patchCacheRow = (
    cache: any,
    userId: string,
    patch: Partial<UserRow>,
  ) => {
    cache.updateQuery(
      { query: SEARCH_USERS, variables: queryVars },
      (data: any) => {
        if (!data?.searchUsers) return data;
        const updated = data.searchUsers.map((r: UserRow) =>
          r.user.id === userId ? { ...r, ...patch } : r,
        );
        return { ...data, searchUsers: updated };
      },
    );
  };

  // FOLLOW
  const [follow] = useMutation<FollowMutationData, FollowMutationVars>(
    FOLLOW_USER,
    {
      optimisticResponse: (vars) => {
        const id = vars.followingId;
        const current = results.find((r) => r.user.id === id);
        const nextCount = Math.max(0, (current?.followersCount ?? 0) + 1);
        return {
          followUser: {
            __typename: "UserSearchResult",
            user: { __typename: "User", id },
            followersCount: nextCount,
            isFollowing: true,
          },
        };
      },
      update: (cache, { data }) => {
        const payload = data?.followUser;
        if (!payload) return;
        patchCacheRow(cache, payload.user.id, {
          followersCount: payload.followersCount,
          isFollowing: payload.isFollowing,
        });
      },
    },
  );

  // UNFOLLOW
  const [unfollow] = useMutation<UnfollowMutationData, UnfollowMutationVars>(
    UNFOLLOW_USER,
    {
      optimisticResponse: (vars) => {
        const id = vars.followingId;
        const current = results.find((r) => r.user.id === id);
        const nextCount = Math.max(0, (current?.followersCount ?? 0) - 1);
        return {
          unfollowUser: {
            __typename: "UserSearchResult",
            user: { __typename: "User", id },
            followersCount: nextCount,
            isFollowing: false,
          },
        };
      },
      update: (cache, { data }) => {
        const payload = data?.unfollowUser;
        if (!payload) return;
        patchCacheRow(cache, payload.user.id, {
          followersCount: payload.followersCount,
          isFollowing: payload.isFollowing,
        });
      },
    },
  );

  // Viktig: follow når newState === true, unfollow når false
  const handleToggleFollow = async (row: UserRow, newState: boolean) => {
    if (newState) {
      await follow({ variables: { followingId: row.user.id } });
    } else {
      await unfollow({ variables: { followingId: row.user.id } });
    }
  };

  return (
    <div className="find-users">
      <h1>Find users to follow</h1>

      <div className="find-users__search">
        <SearchField
          value={term}
          onChange={setTerm}
          onSearch={searchNow}
          placeholder="Search by name or email…"
          loading={visualLoading}
        />
      </div>

      <div className="find-users__list">
        {apiLoading && results.length === 0 && <p>Searching…</p>}
        {!apiLoading && results.length === 0 && term && <p>No users found.</p>}

        {results.map((row) => (
          <UserResultCard
            key={row.user.id}
            row={row}
            onOpen={() => navigate(`/users/${encodeURIComponent(row.user.id)}`)}
            onToggleFollow={(state) => void handleToggleFollow(row, state)}
          />
        ))}
      </div>
    </div>
  );
};

export default FindUsers;
