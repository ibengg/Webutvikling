import React from "react";
import { useQuery, useMutation, useApolloClient } from "@apollo/client/react";
import {
  MY_LIST,
  ADD_TO_LIST,
  MOVE_TO_WATCHED,
  REMOVE_FROM_LIST,
  SET_RATING,
  SET_REVIEW,
  CLEAR_RATING,
} from "../graphql/queries";
import {
  UserMovieListContext,
  MY_LIST_DEFAULT_VARS,
  type UserMovieListContextValue,
  type Status,
} from "./userMovieListContext";
import { useAuth } from "../context/authContext";
import type { MyListData, MyListItem } from "../types/userMovie";

type AddToListResp = { addToList: MyListItem };
type MoveToWatchedResp = { moveToWatched: MyListItem };
type RemoveFromListResp = { removeFromList: boolean };
type SetRatingResp = { setRating: MyListItem };
type SetReviewResp = { setReview: MyListItem };
type ClearRatingResp = { clearRating: MyListItem };

export default function UserMovieListProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId, isAuthenticated } = useAuth();
  const client = useApolloClient();

  const [version, setVersion] = React.useState(0);
  const bump = () => setVersion((v) => v + 1);

  const { data } = useQuery<MyListData>(MY_LIST, {
    variables: MY_LIST_DEFAULT_VARS,
    skip: !isAuthenticated || !userId,
    fetchPolicy: "cache-and-network",
    notifyOnNetworkStatusChange: true,
  });

  React.useEffect(() => {
    if (data) bump();
  }, [data]);

  const readItems = React.useCallback((): MyListItem[] => {
    try {
      const cached = client.readQuery<MyListData>({
        query: MY_LIST,
        variables: MY_LIST_DEFAULT_VARS,
      });
      return cached?.myList?.items ?? [];
    } catch {
      return [];
    }
  }, [client]);

  const writeItems = React.useCallback(
    (items: MyListItem[]) => {
      client.writeQuery<MyListData>({
        query: MY_LIST,
        variables: MY_LIST_DEFAULT_VARS,
        data: { myList: { items, nextCursor: null } },
      });
      bump();
    },
    [client]
  );

  const getStatus = React.useCallback(
    (id: string): Status => {
      if (!isAuthenticated || !userId)
        return { watched: false, wishlist: false };
      const tmdbId = parseInt(id, 10);
      const items = readItems();
      const hit = items.find((i) => i.tmdbId === tmdbId);
      return {
        watched: hit?.status === "WATCHED",
        wishlist: hit?.status === "WISHLIST",
      };
    },
    [isAuthenticated, userId, readItems]
  );

  const [addToList] = useMutation<AddToListResp>(ADD_TO_LIST);
  const [moveToWatched] = useMutation<MoveToWatchedResp>(MOVE_TO_WATCHED);
  const [removeFromList] = useMutation<RemoveFromListResp>(REMOVE_FROM_LIST);

  const [setRating] = useMutation<
    SetRatingResp,
    { tmdbId: number; rating: number }
  >(SET_RATING);

  const [setReview] = useMutation<
    SetReviewResp,
    { tmdbId: number; review: string }
  >(SET_REVIEW);

  const [clearRatingMutation] = useMutation<
    ClearRatingResp,
    { tmdbId: number }
  >(CLEAR_RATING);

  const upsertItem = React.useCallback(
    (entry: MyListItem) => {
      const items = readItems();
      const filtered = items.filter((i) => i.tmdbId !== entry.tmdbId);
      writeItems([...filtered, entry]);
    },
    [readItems, writeItems]
  );

  const removeItem = React.useCallback(
    (tmdbId: number) => {
      const items = readItems();
      writeItems(items.filter((i) => i.tmdbId !== tmdbId));
    },
    [readItems, writeItems]
  );

  const toggleWatched = async (id: string, on: boolean) => {
    if (!isAuthenticated || !userId) return;
    const tmdbId = parseInt(id, 10);

    if (on) {
      const optimistic: MyListItem = {
        __typename: "UserMovieItem",
        tmdbId,
        status: "WATCHED",
        rating: null,
        review: null,
        watchedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      } as MyListItem;

      await addToList({
        variables: { tmdbId, status: "WATCHED" },
        optimisticResponse: { addToList: optimistic },
        update: (_, { data: resp }) => {
          upsertItem((resp?.addToList as MyListItem) ?? optimistic);
        },
      });

      await moveToWatched({ variables: { tmdbId } });
    } else {
      await removeFromList({
        variables: { tmdbId },
        optimisticResponse: { removeFromList: true },
        update: () => removeItem(tmdbId),
      });
    }
  };

  const toggleWishlist = async (id: string, on: boolean) => {
    if (!isAuthenticated || !userId) return;
    const tmdbId = parseInt(id, 10);

    if (on) {
      const optimistic: MyListItem = {
        __typename: "UserMovieItem",
        tmdbId,
        status: "WISHLIST",
        rating: null,
        review: null,
        watchedAt: null,
        createdAt: new Date().toISOString(),
      } as MyListItem;

      await addToList({
        variables: { tmdbId, status: "WISHLIST" },
        optimisticResponse: { addToList: optimistic },
        update: (_, { data: resp }) => {
          upsertItem((resp?.addToList as MyListItem) ?? optimistic);
        },
      });
    } else {
      await removeFromList({
        variables: { tmdbId },
        optimisticResponse: { removeFromList: true },
        update: () => removeItem(tmdbId),
      });
    }
  };

  const updateRating = async (id: string, rating: number) => {
    if (!isAuthenticated || !userId) return;
    const tmdbId = parseInt(id, 10);

    const items = readItems();
    const existing = items.find((i) => i.tmdbId === tmdbId);

    if (!existing) {
      console.error("Movie not in list, cannot rate");
      return;
    }

    const optimistic: MyListItem = {
      ...existing,
      rating,
    };

    try {
      await setRating({
        variables: { tmdbId, rating },
        optimisticResponse: { setRating: optimistic },
        update: (_, { data }) => {
          if (!data?.setRating) return;
          upsertItem(data.setRating);
        },
      });
    } catch (error) {
      console.error("Failed to update rating:", error);
    }
  };

  const updateReview = async (id: string, review: string) => {
    if (!isAuthenticated || !userId) return;
    const tmdbId = parseInt(id, 10);

    const items = readItems();
    const existing = items.find((i) => i.tmdbId === tmdbId);

    if (!existing) {
      console.error("Movie not in list, cannot review");
      return;
    }

    const optimistic: MyListItem = {
      ...existing,
      review,
    };

    try {
      await setReview({
        variables: { tmdbId, review },
        optimisticResponse: { setReview: optimistic },
        update: (_, { data }) => {
          if (!data?.setReview) return;
          upsertItem(data.setReview);
        },
      });
    } catch (error) {
      console.error("Failed to update review:", error);
    }
  };

  const clearRating = async (id: string) => {
    if (!isAuthenticated || !userId) return;
    const tmdbId = parseInt(id, 10);

    const items = readItems();
    const existing = items.find((i) => i.tmdbId === tmdbId);

    if (!existing) {
      console.error("Movie not in list, cannot clear rating");
      return;
    }

    const optimistic: MyListItem = {
      ...existing,
      rating: null,
      review: null, // Delete review as well when cleared
    };

    try {
      await clearRatingMutation({
        variables: { tmdbId },
        optimisticResponse: { clearRating: optimistic },
        update: (_, { data }) => {
          if (!data?.clearRating) return;
          upsertItem(data.clearRating);
        },
      });
    } catch (error) {
      console.error("Failed to clear rating:", error);
    }
  };

  const items = readItems();

  const value: UserMovieListContextValue = {
    getStatus,
    toggleWatched,
    toggleWishlist,
    updateRating,
    updateReview,
    clearRating,
    stateVersion: version,
    items,
  };

  return (
    <UserMovieListContext.Provider value={value}>
      {children}
    </UserMovieListContext.Provider>
  );
}
