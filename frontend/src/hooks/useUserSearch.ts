import { useLazyQuery } from "@apollo/client/react";
import { useEffect, useState } from "react";
import { SEARCH_USERS } from "../graphql/userQueries";
import { useDebouncedSearch } from "./useDebouncedSearch";

export type UserRow = {
  user: { id: string; name?: string | null; email: string };
  followersCount: number;
  isFollowing: boolean;
};

type SearchUsersData = { searchUsers: UserRow[] };

export function useUserSearch(initial = "") {
  const [term, setTerm] = useState(initial);

  const [runSearch, { data, loading: apiLoading }] =
    useLazyQuery<SearchUsersData>(SEARCH_USERS, {
      fetchPolicy: "network-only",
    });

  const { debouncedValue, visualLoading } = useDebouncedSearch(
    term,
    apiLoading,
    300,  // debounce
    500   // min spinner
  );

  // Kjør søk når debouncedValue endres
  useEffect(() => {
    const q = debouncedValue.trim();
    if (!q) return;
    runSearch({ variables: { query: q, limit: 20 } });
  }, [debouncedValue, runSearch]);

  // Knapper/Enter kan trigge manuelt søk uten å vente på debounce
  const searchNow = (value?: string) => {
    const q = (value ?? term).trim();
    if (!q) return;
    runSearch({ variables: { query: q, limit: 20 } });
  };

  const results = data?.searchUsers ?? [];

  return {
    term,
    setTerm,
    results,
    apiLoading,     // ren nettverks-loading
    visualLoading,  // smooth spinner for input-komponenten
    searchNow,
  };
}
