import { Resolver, Query, Mutation, Arg, Ctx, Int } from "type-graphql";
import { prisma } from "../db/prisma";
import { User } from "../models/User";
import { UserSearchResult, UserProfileView } from "../models/UserExtra";
import {
  UserMovieConnection,
  UserMovieItem,
  UserMovieStatusGQL,
} from "../models/UserMovie";
import { UserMovieStatus as PrismaUserMovieStatus } from "@prisma/client";

// Samsvar med contexten du setter i index.ts
type CtxType = {
  req: { headers: Record<string, string | undefined> };
  user?: { id: string; email: string; name: string | null } | null;
};

@Resolver()
export class UserResolver {
  // Søk etter brukere (ekskluderer innlogget bruker)
  @Query(() => [UserSearchResult])
  async searchUsers(
    @Ctx() ctx: CtxType,
    @Arg("query", () => String) query: string,
    @Arg("limit", () => Int, { defaultValue: 20 }) limit: number,
  ): Promise<UserSearchResult[]> {
    const currentUserId = ctx.user?.id ?? null;

    // Enkelt søk på name eller email (case-insensitive)
    const users = await prisma.user.findMany({
      where: {
        AND: [
          {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
            ],
          },
          // Ikke returner innlogget bruker i søk
          ...(currentUserId ? [{ id: { not: currentUserId } }] : []),
        ],
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    if (users.length === 0) return [];

    const targetIds = users.map((u) => u.id);

    // Hent alle "jeg følger disse?" i ett kall
    let myFollows: { followingID: string }[] = [];
    if (currentUserId) {
      myFollows = await prisma.userFollows.findMany({
        where: { followerID: currentUserId, followingID: { in: targetIds } },
        select: { followingID: true },
      });
    }
    const iFollow = new Set(myFollows.map((f) => f.followingID));

    // Hent follower-counts i ett kall (groupBy)
    const followerCounts = await prisma.userFollows.groupBy({
      by: ["followingID"],
      where: { followingID: { in: targetIds } },
      _count: true,
    });
    const followerCountMap = new Map(
      followerCounts.map((r) => [r.followingID, r._count]),
    );

    return users.map((u) => ({
      user: u as User,
      followersCount: followerCountMap.get(u.id) ?? 0,
      isFollowing: currentUserId ? iFollow.has(u.id) : false,
    }));
  }

  // Profilvisning for en spesifikk bruker
  @Query(() => UserProfileView)
  async userProfile(
    @Ctx() ctx: CtxType,
    @Arg("id", () => String) id: string,
  ): Promise<UserProfileView> {
    const u = await prisma.user.findUnique({ where: { id } });
    if (!u) {
      throw new Error("User not found");
    }

    // followers: hvor mange følger denne brukeren
    const followersCount = await prisma.userFollows.count({
      where: { followingID: id },
    });

    // following: hvor mange denne brukeren følger
    const followingCount = await prisma.userFollows.count({
      where: { followerID: id },
    });

    // følger innlogget bruker denne?
    const currentUserId = ctx.user?.id ?? null;
    let isFollowing = false;
    if (currentUserId) {
      const relation = await prisma.userFollows.findUnique({
        where: {
          followerID_followingID: {
            followerID: currentUserId,
            followingID: id,
          },
        },
      });
      isFollowing = !!relation;
    }

    return {
      user: u as unknown as User,
      followersCount,
      followingCount,
      isFollowing,
    };
  }

  @Query(() => [User])
  async getFollowers(
    @Arg("userId", () => String) userId: string,
  ): Promise<User[]> {
    const results = await prisma.userFollows.findMany({
      where: { followingID: userId },
      include: { follower: true },
    });
    return results.map((r) => r.follower as unknown as User);
  }

  @Query(() => [User])
  async getFollowing(
    @Arg("userId", () => String) userId: string,
  ): Promise<User[]> {
    const results = await prisma.userFollows.findMany({
      where: { followerID: userId },
      include: { following: true },
    });
    return results.map((r) => r.following as unknown as User);
  }

  @Mutation(() => UserSearchResult)
  async followUser(
    @Ctx() ctx: CtxType,
    @Arg("followingId", () => String) followingId: string,
  ): Promise<UserSearchResult> {
    const followerId = ctx.user?.id;
    if (!followerId) throw new Error("Authentication required");

    const existing = await prisma.userFollows.findUnique({
      where: {
        followerID_followingID: {
          followerID: followerId,
          followingID: followingId,
        },
      },
    });

    if (!existing) {
      await prisma.userFollows.create({
        data: { followerID: followerId, followingID: followingId },
      });
    }

    const u = await prisma.user.findUnique({ where: { id: followingId } });
    if (!u) throw new Error("User not found");

    const followersCount = await prisma.userFollows.count({
      where: { followingID: followingId },
    });

    return {
      user: u as unknown as User,
      followersCount,
      isFollowing: true,
    };
  }

  @Mutation(() => UserSearchResult)
  async unfollowUser(
    @Ctx() ctx: CtxType,
    @Arg("followingId", () => String) followingId: string,
  ): Promise<UserSearchResult> {
    const followerId = ctx.user?.id;
    if (!followerId) throw new Error("Authentication required");

    if (followerId !== followingId) {
      await prisma.userFollows
        .delete({
          where: {
            followerID_followingID: {
              followerID: followerId,
              followingID: followingId,
            },
          },
        })
        .catch(() => void 0);
    }

    const u = await prisma.user.findUnique({ where: { id: followingId } });
    if (!u) throw new Error("User not found");

    const followersCount = await prisma.userFollows.count({
      where: { followingID: followingId },
    });

    return {
      user: u as unknown as User,
      followersCount,
      isFollowing: false,
    };
  }

  @Query(() => UserMovieConnection)
  async userList(
    @Arg("userId", () => String) userId: string,
    @Arg("status", () => UserMovieStatusGQL, { nullable: true })
    status?: UserMovieStatusGQL,
    @Arg("limit", () => Int, { defaultValue: 50 }) limit?: number,
    @Arg("cursor", () => String, { nullable: true }) cursor?: string,
  ): Promise<UserMovieConnection> {
    const take = Math.min(limit ?? 50, 200);

    const where: any = { userId };
    if (status) {
      // Prisma forventer PrismaUserMovieStatus, GraphQL gir UserMovieStatusGQL (samme stringverdier)
      where.status = status as unknown as PrismaUserMovieStatus;
    }

    const cursorObj = cursor ? { id: cursor } : undefined;

    const rows = await prisma.userMovie.findMany({
      where,
      take: take + 1,
      ...(cursorObj ? { skip: 1, cursor: cursorObj } : {}),
      orderBy: { createdAt: "desc" },
      include: {
        movie: { select: { tmdbId: true } },
      },
    });

    let nextCursor: string | null = null;
    if (rows.length > take) {
      const next = rows.pop()!;
      nextCursor = next.id;
    }

    const items: UserMovieItem[] = rows.map((r) => ({
      tmdbId: r.movie.tmdbId,
      status: r.status as unknown as UserMovieStatusGQL, // cast tilbake til GQL-enum
      rating: r.rating ?? null,
      review: r.review ?? null,
      watchedAt: r.watchedAt ? r.watchedAt.toISOString() : null,
      createdAt: r.createdAt.toISOString(),
    }));

    return { items, nextCursor };
  }
}
