import { ObjectType, Field, Int } from "type-graphql";
import { User } from "./User";

@ObjectType()
export class UserSearchResult {
  @Field(() => User)
  user!: User;

  @Field(() => Int)
  followersCount!: number;

  @Field(() => Boolean)
  isFollowing!: boolean; // om innlogget bruker følger denne
}

@ObjectType()
export class UserProfileView {
  @Field(() => User)
  user!: User;

  @Field(() => Int)
  followersCount!: number;

  @Field(() => Int)
  followingCount!: number;

  @Field(() => Boolean)
  isFollowing!: boolean;
}
