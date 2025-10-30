import { gql } from "@apollo/client";

export const SEARCH_USERS = gql`
  query SearchUsers($query: String!, $limit: Int) {
    searchUsers(query: $query, limit: $limit) {
      user {
        id
        email
        name
        createdAt
      }
      followersCount
      isFollowing
    }
  }
`;

export const GET_USER_PROFILE = gql`
  query UserProfile($id: String!) {
    userProfile(id: $id) {
      user {
        id
        email
        name
        createdAt
      }
      followersCount
      followingCount
      isFollowing
    }
  }
`;

export const FOLLOW_USER = gql`
  mutation FollowUser($followingId: String!) {
    followUser(followingId: $followingId) {
      user {
        id
      }
      followersCount
      isFollowing
    }
  }
`;

export const UNFOLLOW_USER = gql`
  mutation UnfollowUser($followingId: String!) {
    unfollowUser(followingId: $followingId) {
      user {
        id
      }
      followersCount
      isFollowing
    }
  }
`;

// En annen brukers filmliste
export const USER_LIST = gql`
  query UserList(
    $userId: String!
    $status: UserMovieStatus
    $limit: Int
    $cursor: String
  ) {
    userList(userId: $userId, status: $status, limit: $limit, cursor: $cursor) {
      items {
        tmdbId
        status
        rating
        review
        watchedAt
        createdAt
      }
      nextCursor
    }
  }
`;

export const GET_FOLLOWERS = gql`
  query GetFollowers($userId: String!) {
    getFollowers(userId: $userId) {
      id
      name
      email
    }
  }
`;

export const GET_FOLLOWING = gql`
  query GetFollowing($userId: String!) {
    getFollowing(userId: $userId) {
      id
      name
      email
    }
  }
`;
