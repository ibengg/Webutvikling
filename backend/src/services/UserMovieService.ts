// src/services/UserMovieService.ts
import { prisma } from "../db/prisma";
import { UserMovieStatus } from "@prisma/client";

export type ListItem = {
  tmdbId: number;
  status: "WATCHED" | "WISHLIST";
  rating?: number | null;
  review?: string | null;
  watchedAt?: string | null;
  createdAt: string;
};

export class UserMovieService {
  constructor(private userId: string) {}

  private async ensureUser() {
    // Gir deg en stabil demo-bruker (id: "demo-user")
    await prisma.user.upsert({
      where: { id: this.userId },
      update: {},
      create: {
        id: this.userId,
        email: "demo@user.local",
        name: "Demo User",
      },
    });
  }

  private async ensureMovie(
    tmdbId: number,
    minimal?: { title: string; year?: number; posterPath?: string },
  ) {
    const found = await prisma.movie.findUnique({ where: { tmdbId } });
    if (found) return found;

    // Minimal cache; kall TMDb senere for å fylle inn hvis dere vil.
    return prisma.movie.create({
      data: {
        tmdbId,
        title: minimal?.title ?? `TMDb ${tmdbId}`,
        year: minimal?.year ?? null,
        posterPath: minimal?.posterPath ?? null,
      },
    });
  }

  async addToList(tmdbId: number, status: "WATCHED" | "WISHLIST") {
    await this.ensureUser();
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

  async moveToWatched(tmdbId: number, watchedAt?: string) {
    await this.ensureUser();
    const movie = await prisma.movie.findUnique({ where: { tmdbId } });
    if (!movie) throw new Error("Movie not found in cache. Add to list first.");

    const row = await prisma.userMovie.update({
      where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      data: {
        status: "WATCHED",
        watchedAt: watchedAt ? new Date(watchedAt) : new Date(),
      },
      include: { movie: true },
    });
    return this.toListItem(row.movie.tmdbId, row);
  }

  async setRating(tmdbId: number, rating: number) {
    await this.ensureUser();
    if (rating < 0 || rating > 10) throw new Error("Rating must be 0–10");

    const movie = await prisma.movie.findUnique({ where: { tmdbId } });
    if (!movie) throw new Error("Movie not found in cache.");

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

  async removeFromList(tmdbId: number) {
    await this.ensureUser();
    const movie = await prisma.movie.findUnique({ where: { tmdbId } });
    if (!movie) return true; // allerede borte

    await prisma.userMovie
      .delete({
        where: { userId_movieId: { userId: this.userId, movieId: movie.id } },
      })
      .catch(() => {});
    return true;
  }

  async myList(params: {
    status?: "WATCHED" | "WISHLIST";
    limit?: number;
    cursor?: string;
  }) {
    await this.ensureUser();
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

  private toListItem(
    tmdbId: number,
    row: {
      status: UserMovieStatus;
      rating: number | null;
      review: string | null;
      watchedAt: Date | null;
      createdAt: Date;
    },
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
