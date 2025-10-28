// backend/src/services/UserMovieService.ts

import { prisma } from "../db/prisma";
import { UserMovieStatus } from "@prisma/client";
import { TMDBService } from "./TMDBService";

export type ListItem = {
  tmdbId: number;
  status: "WATCHED" | "WISHLIST";
  rating?: number | null;
  review?: string | null;
  watchedAt?: string | null;
  createdAt: string;
};

export class UserMovieService {
  private tmdb = new TMDBService();

  constructor(private userId: string) {}

  private async ensureMovie(
    tmdbId: number,
    minimal?: { title?: string; year?: number; posterPath?: string | null }
  ) {
    // Find if exists
    const found = await prisma.movie.findUnique({ where: { tmdbId } });
    if (found) return found;

    // Fetch from TMDB
    let m: any | null = null;
    try {
      m =
        (await (this.tmdb as any).getMovieDetails?.(tmdbId)) ??
        (await (this.tmdb as any).getDetails?.(tmdbId)) ??
        null;
    } catch {
      m = null;
    }

    const title = m?.title ?? minimal?.title ?? `TMDb ${tmdbId}`;
    const year =
      typeof m?.release_date === "string" && m.release_date
        ? new Date(m.release_date).getFullYear()
        : (minimal?.year ?? null);
    const posterPath = m?.poster_path ?? minimal?.posterPath ?? null;

    // Upsert ensures no race conditions if two requests hit simultaneously
    return prisma.movie.upsert({
      where: { tmdbId },
      update: { title, year, posterPath },
      create: { tmdbId, title, year, posterPath },
    });
  }

  /** Add to list (WATCHED or WISHLIST) – upserts Movie automatically */
  async addToList(tmdbId: number, status: "WATCHED" | "WISHLIST") {
    // Verify user exists (throws if not)
    const user = await prisma.user.findUnique({
      where: { id: this.userId },
    });
    if (!user) {
      throw new Error("User not found");
    }

    const movie = await this.ensureMovie(tmdbId);

    const row = await prisma.userMovie.upsert({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      update: { status: status as UserMovieStatus },
      create: {
        userId: this.userId,
        movieId: movie.id,
        status: status as UserMovieStatus,
      },
      include: { movie: true },
    });
    return this.toListItem(row.movie.tmdbId, row);
  }

  /** Mark as watched – creates Movie if needed, sets watchedAt */
  async moveToWatched(tmdbId: number, watchedAt?: string) {
    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: this.userId },
    });
    if (!user) {
      throw new Error("User not found");
    }

    const movie = await this.ensureMovie(tmdbId);

    const row = await prisma.userMovie.upsert({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      update: {
        status: "WATCHED",
        watchedAt: watchedAt ? new Date(watchedAt) : new Date(),
      },
      create: {
        userId: this.userId,
        movieId: movie.id,
        status: "WATCHED",
        watchedAt: watchedAt ? new Date(watchedAt) : new Date(),
      },
      include: { movie: true },
    });
    return this.toListItem(row.movie.tmdbId, row);
  }

  /** Set rating – requires status to be WATCHED */
  async setRating(tmdbId: number, rating: number) {
    if (rating < 0 || rating > 10) throw new Error("Rating must be 0–10");

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: this.userId },
    });
    if (!user) {
      throw new Error("User not found");
    }

    const movie = await this.ensureMovie(tmdbId);

    const rel = await prisma.userMovie.findUnique({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
    });
    if (!rel || rel.status !== "WATCHED") {
      throw new Error("You can only rate movies with status WATCHED");
    }

    const row = await prisma.userMovie.update({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      data: { rating },
      include: { movie: true },
    });
    return this.toListItem(row.movie.tmdbId, row);
  }

  /** Set review – requires status to be WATCHED */
  async setReview(tmdbId: number, review: string) {
    if (review.length > 200)
      throw new Error("Review must be under 200 characters");

    const user = await prisma.user.findUnique({ where: { id: this.userId } });
    if (!user) throw new Error("User not found");

    const movie = await this.ensureMovie(tmdbId);

    const rel = await prisma.userMovie.findUnique({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
    });
    if (!rel || rel.status !== "WATCHED") {
      throw new Error("You can only review movies with status WATCHED");
    }

    const row = await prisma.userMovie.update({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      data: { review },
      include: { movie: true },
    });

    return this.toListItem(row.movie.tmdbId, row);
  }

  /** Set both rating and review (can be null to clear them) */
  async setRatingAndReview(
    tmdbId: number,
    rating: number | null,
    review: string | null
  ): Promise<ListItem> {
    const user = await prisma.user.findUnique({
      where: { id: this.userId },
    });
    if (!user) throw new Error("User not found");

    const movie = await this.ensureMovie(tmdbId);

    const rel = await prisma.userMovie.findUnique({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
    });

    if (!rel || rel.status !== "WATCHED") {
      throw new Error("You can only modify rating/review for WATCHED movies");
    }

    const row = await prisma.userMovie.update({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      data: { rating, review },
      include: { movie: true },
    });

    return this.toListItem(row.movie.tmdbId, row);
  }

  /** Remove from list – keeps Movie row (cache) */
  async removeFromList(tmdbId: number) {
    const movie = await prisma.movie.findUnique({ where: { tmdbId } });
    if (!movie) return true; // already gone

    await prisma.userMovie
      .delete({
        where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      })
      .catch(() => {});
    return true;
  }

  /** Get user's list (paginated) */
  async myList(params: {
    status?: "WATCHED" | "WISHLIST";
    limit?: number;
    cursor?: string;
  }) {
    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: this.userId },
    });
    if (!user) {
      throw new Error("User not found");
    }

    const limit = Math.min(params.limit ?? 20, 50);
    const where = {
      userId: this.userId,
      ...(params.status ? { status: params.status as UserMovieStatus } : {}),
    };

    const rows = await prisma.userMovie.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(params.cursor ? { cursor: { id: params.cursor }, skip: 1 } : {}),
      include: { movie: true },
    });

    const hasNextPage = rows.length > limit;
    const slice = rows.slice(0, limit);

    return {
      items: slice.map((r) => this.toListItem(r.movie.tmdbId, r)),
      nextCursor: hasNextPage ? slice[slice.length - 1].id : null,
    };
  }

  // --- mapper ---
  private toListItem(
    tmdbId: number,
    row: {
      status: UserMovieStatus;
      rating: number | null;
      review: string | null;
      watchedAt: Date | null;
      createdAt: Date;
    }
  ): ListItem {
    return {
      tmdbId,
      status: row.status,
      rating: row.rating,
      review: row.review,
      watchedAt: row.watchedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
