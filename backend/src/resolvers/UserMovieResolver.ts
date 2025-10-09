// src/resolvers/UserMovieResolver.ts
import { Resolver, Query, Mutation, Arg, Ctx, Int } from "type-graphql";
import {
  UserMovieConnection,
  UserMovieItem,
  UserMovieStatusGQL,
} from "../models/UserMovie";
import { UserMovieService, ListItem } from "../services/UserMovieService";

type CtxType = { req: { headers: Record<string, string | undefined> } };

@Resolver()
export class UserMovieResolver {
  private svc(ctx: CtxType) {
    // Midlertidig auth: les user-id fra header. Fallback "demo".
    const userId = (ctx.req.headers["x-user-id"] as string) || "demo-user";
    return new UserMovieService(userId);
  }

  // Mapper fra service-typer -> GraphQL-typer
  private toGqlItem(item: ListItem): UserMovieItem {
    return {
      tmdbId: item.tmdbId,
      status: item.status as UserMovieStatusGQL,
      rating: item.rating ?? null,
      review: item.review ?? null,
      watchedAt: item.watchedAt ?? null,
      createdAt: item.createdAt,
    } as UserMovieItem;
  }

  @Query(() => UserMovieConnection, {
    description: "Get my list (optionally filtered by status)",
  })
  async myList(
    @Ctx() ctx: CtxType,
    @Arg("status", () => UserMovieStatusGQL, { nullable: true })
    status?: UserMovieStatusGQL,
    @Arg("limit", () => Int, { nullable: true, defaultValue: 20 })
    limit?: number,
    @Arg("cursor", () => String, { nullable: true }) cursor?: string,
  ): Promise<UserMovieConnection> {
    const res = await this.svc(ctx).myList({
      status: status as "WATCHED" | "WISHLIST" | undefined,
      limit,
      cursor,
    });
    return {
      items: res.items.map((i) => this.toGqlItem(i)),
      nextCursor: res.nextCursor,
    } as UserMovieConnection;
  }

  @Mutation(() => UserMovieItem)
  async addToList(
    @Ctx() ctx: CtxType,
    @Arg("tmdbId", () => Int) tmdbId: number,
    @Arg("status", () => UserMovieStatusGQL) status: UserMovieStatusGQL,
  ): Promise<UserMovieItem> {
    const item = await this.svc(ctx).addToList(
      tmdbId,
      status as "WATCHED" | "WISHLIST",
    );
    return this.toGqlItem(item);
  }

  @Mutation(() => UserMovieItem)
  async moveToWatched(
    @Ctx() ctx: CtxType,
    @Arg("tmdbId", () => Int) tmdbId: number,
    @Arg("watchedAt", () => String, { nullable: true }) watchedAt?: string,
  ): Promise<UserMovieItem> {
    const item = await this.svc(ctx).moveToWatched(tmdbId, watchedAt);
    return this.toGqlItem(item);
  }

  @Mutation(() => UserMovieItem)
  async setRating(
    @Ctx() ctx: CtxType,
    @Arg("tmdbId", () => Int) tmdbId: number,
    @Arg("rating", () => Int) rating: number,
  ): Promise<UserMovieItem> {
    const item = await this.svc(ctx).setRating(tmdbId, rating);
    return this.toGqlItem(item);
  }

  @Mutation(() => Boolean)
  async removeFromList(
    @Ctx() ctx: CtxType,
    @Arg("tmdbId", () => Int) tmdbId: number,
  ): Promise<boolean> {
    return this.svc(ctx).removeFromList(tmdbId);
  }
}
