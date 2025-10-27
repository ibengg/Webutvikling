import { createContext, useContext } from "react";
import type { MyListItem, MyListData } from "../types/userMovie";

export type Status = { watched: boolean; wishlist: boolean };

export type UserMovieListContextValue = {
  getStatus: (id: string) => Status;
  toggleWatched: (id: string, on: boolean) => Promise<void>;
  toggleWishlist: (id: string, on: boolean) => Promise<void>;
  updateRating: (id: string, rating: number) => Promise<void>;
  updateReview: (id: string, review: string) => Promise<void>;
  clearRating: (id: string) => Promise<void>;
  stateVersion: number;
  items: MyListItem[];
};

export const MY_LIST_DEFAULT_VARS: { status: null; limit: number } = {
  status: null,
  limit: 1000,
};

export const UserMovieListContext = createContext<
  UserMovieListContextValue | undefined
>(undefined);

export function useUserMovieList(): UserMovieListContextValue {
  const ctx = useContext(UserMovieListContext);
  if (!ctx)
    throw new Error(
      "useUserMovieList must be used within UserMovieListProvider"
    );
  return ctx;
}

export type { MyListItem, MyListData };
