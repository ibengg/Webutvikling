// frontend/src/types/userMovie.ts
export type UserMovieStatus = "WATCHED" | "WISHLIST";

export type MyListItem = {
  tmdbId: number;
  status: UserMovieStatus;
  rating?: number | null;
  review?: string | null;
  watchedAt?: string | null;
  createdAt: string;
};

export type MyListData = {
  myList: {
    items: MyListItem[];
    nextCursor?: string | null;
  };
};
