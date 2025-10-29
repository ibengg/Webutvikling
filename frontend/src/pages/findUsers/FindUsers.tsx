import React, { useEffect } from "react";
import { ApolloCache } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FOLLOW_USER,
  UNFOLLOW_USER,
  SEARCH_USERS,
} from "../../graphql/userQueries";
import { patchProfileCache } from "../../graphql/cacheUtils";
import SearchField from "../../components/searchfield/SearchField";
import UserResultCard from "../../components/userResultCard/UserResultCard";
import "../../index.css";
import "./FindUsers.css";
import { useUserSearch, type UserRow } from "../../hooks/useUserSearch";

// --- Types for mutation results and variables ---
type GqlUserLite = { __typename?: "User"; id: string };

type GqlUserSearchResult = {
  __typename?: "UserSearchResult";
  user: GqlUserLite;
  followersCount: number;
  isFollowing: boolean;
};

type SearchUsersData = { searchUsers: GqlUserSearchResult[] };

type FollowMutationData = { followUser: GqlUserSearchResult };
type FollowMutationVars = { followingId: string };

type UnfollowMutationData = { unfollowUser: GqlUserSearchResult };
type UnfollowMutationVars = { followingId: string };

const FindUsers: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize search term from URL
  const initialSearchTerm = searchParams.get("q") || "";
  
  const { term, setTerm, results, apiLoading, visualLoading, searchNow } =
    useUserSearch(initialSearchTerm);

  // Sync URL with search term
  useEffect(() => {
    const params = new URLSearchParams();
    
    if (term) {
      params.set("q", term);
    }
    
    setSearchParams(params, { replace: true });
  }, [term, setSearchParams]);

  // Trigger search on initial load if there's a search term in URL
  useEffect(() => {
    if (initialSearchTerm) {
      searchNow();
    }
  }, []); // Only on mount

  const queryVars = { query: term.trim(), limit: 20 };

  const patchCacheRow = (
    cache: ApolloCache,
    userId: string,
    patch: Partial<UserRow>,
  ) => {
    cache.updateQuery<SearchUsersData>(
      { query: SEARCH_USERS, variables: queryVars },
      (data: SearchUsersData | null | undefined) => {
        if (!data?.searchUsers) return data;
        const updated = data.searchUsers.map((r: GqlUserSearchResult) =>
          r.user.id === userId
            ? {
                ...r,
                followersCount: patch.followersCount ?? r.followersCount,
                isFollowing: patch.isFollowing ?? r.isFollowing,
              }
            : r,
        );
        return { ...data, searchUsers: updated };
      },
    );
  };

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

        // Update the current search list (existing logic)
        patchCacheRow(cache, payload.user.id, {
          followersCount: payload.followersCount,
          isFollowing: payload.isFollowing,
        });

        // Update the profile cache for the same user
        patchProfileCache(cache, payload.user.id, {
          followersCount: payload.followersCount,
          isFollowing: payload.isFollowing,
        });
      },
    },
  );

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

        // Update the current search list
        patchCacheRow(cache, payload.user.id, {
          followersCount: payload.followersCount,
          isFollowing: payload.isFollowing,
        });

        // Update the profile cache for the same user
        patchProfileCache(cache, payload.user.id, {
          followersCount: payload.followersCount,
          isFollowing: payload.isFollowing,
        });
      },
    },
  );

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
