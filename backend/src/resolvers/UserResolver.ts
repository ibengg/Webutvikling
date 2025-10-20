// src/resolvers/userResolver.ts
import { Resolver, Query, Mutation, Arg } from "type-graphql";
import { userController } from "../controllers/userController";
import { User } from "../models/User"; // Assuming you have a User GraphQL model

@Resolver()
export class UserResolver {
  @Query(() => [User])
  async getFollowers(@Arg("userId", () => String) userId: string): Promise<User[]> {
    // Fetch followers of a user
    return await userController.getFollowers(userId);
  }

  @Query(() => [User])
  async getFollowing(@Arg("userId", () => String) userId: string): Promise<User[]> {
    // Fetch users the given user is following
    return await userController.getFollowing(userId);
  }

  @Mutation(() => Boolean)
  async followUser(
    @Arg("followerId", () => String) followerId: string,
    @Arg("followingId", () => String) followingId: string
  ): Promise<boolean> {
    // Follow another user
    return await userController.followUser(followerId, followingId);
  }

  @Mutation(() => Boolean)
  async unfollowUser(
    @Arg("followerId", () => String) followerId: string,
    @Arg("followingId", () => String) followingId: string
  ): Promise<boolean> {
    // Unfollow another user
    return await userController.unfollowUser(followerId, followingId);
  }
}