// backend/src/controllers/authController.ts
import { prisma } from "../db/prisma";

export const userController = {
  async getFollowers(userId: string) {
    // Fetch followers of a user
    const followers = await prisma.userFollows.findMany({
      where: { followingID: userId },
      include: { follower: true },
    });
    return followers.map((follow) => follow.follower);
  },

  async getFollowing(userId: string) {
    // Fetch users the given user is following
    const following = await prisma.userFollows.findMany({
      where: { followerID: userId },
      include: { following: true },
    });
    return following.map((follow) => follow.following);
  },

  async followUser(followerId: string, followingId: string) {
    // Prevent self-following
    if (followerId === followingId) {
      throw new Error("You cannot follow yourself.");
    }

      // Check if the follow relationship already exists
    const existingFollow = await prisma.userFollows.findUnique({
        where: {
        followerID_followingID: {
            followerID: followerId,
            followingID: followingId,
        },
        },
    });

    if (existingFollow) {
        throw new Error("You are already following this user.");
    }

    // Create a follow relationship
    await prisma.userFollows.create({
      data: {
        followerID: followerId,
        followingID: followingId,
      },
    });

    return true;
  },

  async unfollowUser(followerId: string, followingId: string) {
    // Delete a follow relationship, using the composite PK
    await prisma.userFollows.delete({
        where: {
            followerID_followingID: {
              followerID: followerId,
              followingID: followingId,
            },
          },
    });

    return true;
  },
};
