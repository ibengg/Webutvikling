import type { ApolloCache, OperationVariables } from "@apollo/client";
import { GET_USER_PROFILE, SEARCH_USERS } from "./userQueries";

// ---- Types for the bits we read/write in cache ----
type GetUserProfileVars = { id: string };
type UserProfileCache = {
  userProfile: {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      createdAt?: string;
    };
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
  };
};

type UserSearchRow = {
  __typename?: string;
  user: { __typename?: string; id: string };
  followersCount: number;
  isFollowing: boolean;
};

type SearchUsersRes = { searchUsers: UserSearchRow[] };

// -----------------------
// Update userProfile(id: X) in cache.
// -----------------------
export function patchProfileCache(
  cache: ApolloCache,
  userId: string,
  patch: { followersCount?: number; isFollowing?: boolean },
) {
  cache.updateQuery<UserProfileCache, GetUserProfileVars>(
    { query: GET_USER_PROFILE, variables: { id: userId } },
    (data) => {
      if (!data?.userProfile) return data;
      return {
        userProfile: {
          ...data.userProfile,
          ...patch,
        },
      };
    },
  );
}

/**
 * Find all cached argument combinations for searchUsers(...) in ROOT_QUERY.
 * Apollo stores field keys like: searchUsers({"query":"x","limit":20})
 */
function findAllSearchUsersVariables(
  cache: ApolloCache,
): Array<Record<string, unknown>> {
  const extracted = cache.extract() as Record<string, unknown>;
  const root = extracted["ROOT_QUERY"] as Record<string, unknown> | undefined;
  if (!root) return [];

  const varsList: Array<Record<string, unknown>> = [];
  for (const key of Object.keys(root)) {
    if (!key.startsWith("searchUsers(")) continue;

    const start = key.indexOf("(");
    const end = key.lastIndexOf(")");
    if (start === -1 || end === -1) continue;

    const json = key.slice(start + 1, end);
    try {
      const parsed = JSON.parse(json) as unknown;
      if (parsed && typeof parsed === "object") {
        varsList.push(parsed as Record<string, unknown>);
      }
    } catch {
      // ignore invalid/unknown keys
    }
  }
  return varsList;
}

/**
 * Patch ALL cached SEARCH_USERS results (regardless of search term/limit)
 * so that rows for the specified user reflect the new state.
 */
export function patchAllSearchUsers(
  cache: ApolloCache,
  userId: string,
  patch: { followersCount?: number; isFollowing?: boolean },
) {
  const allVars = findAllSearchUsersVariables(cache);

  for (const variables of allVars) {
    const data = cache.readQuery<SearchUsersRes, OperationVariables>({
      query: SEARCH_USERS,
      variables: variables as OperationVariables,
    });

    if (!data?.searchUsers) continue;

    const updated: UserSearchRow[] = data.searchUsers.map((row) => {
      const id = row?.user?.id;
      if (id !== userId) return row;
      return {
        ...row,
        followersCount: patch.followersCount ?? row.followersCount ?? 0,
        isFollowing: patch.isFollowing ?? row.isFollowing ?? false,
      };
    });

    cache.writeQuery<SearchUsersRes, OperationVariables>({
      query: SEARCH_USERS,
      variables: variables as OperationVariables,
      data: { searchUsers: updated },
    });
  }
}
