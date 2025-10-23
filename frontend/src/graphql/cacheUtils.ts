// frontend/src/graphql/cacheUtils.ts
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
// Oppdater userProfile(id: X) i cache.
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
 * Finn alle cachede argument-kombinasjoner for searchUsers(...) i ROOT_QUERY.
 * Apollo lagrer felt-nøkler som: searchUsers({"query":"x","limit":20})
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
      // ignorér ugyldige/ukjente nøkler
    }
  }
  return varsList;
}

/**
 * Patch ALLE cachede SEARCH_USERS-resultater (uansett søketerm/limit)
 * slik at rader for angitt bruker reflekterer ny state.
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
