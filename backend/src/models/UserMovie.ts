// src/models/UserMovie.ts
import { ObjectType, Field, Int, registerEnumType } from "type-graphql";

export enum UserMovieStatusGQL {
  WATCHED = "WATCHED",
  WISHLIST = "WISHLIST",
}
registerEnumType(UserMovieStatusGQL, { name: "UserMovieStatus" });

@ObjectType()
export class UserMovieItem {
  @Field(() => Int)
  tmdbId!: number;

  @Field(() => UserMovieStatusGQL)
  status!: UserMovieStatusGQL;

  @Field(() => Int, { nullable: true })
  rating?: number | null;

  @Field(() => String, { nullable: true })
  review?: string | null;

  @Field(() => String, { nullable: true })
  watchedAt?: string | null;

  @Field(() => String)
  createdAt!: string;
}

@ObjectType()
export class UserMovieConnection {
  @Field(() => [UserMovieItem])
  items!: UserMovieItem[];

  @Field(() => String, { nullable: true })
  nextCursor?: string | null;
}
