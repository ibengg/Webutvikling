// src/models/Movie.ts
import { ObjectType, Field, ID, Float, Int } from "type-graphql";

@ObjectType()
export class Movie {
  @Field(() => ID)
  id!: number;

  @Field(() => String)
  title!: string;

  @Field(() => String, { nullable: true })
  overview!: string;

  @Field(() => String, { nullable: true })
  poster_path?: string;

  @Field(() => String, { nullable: true })
  backdrop_path?: string;

  @Field(() => Float)
  vote_average!: number;

  @Field(() => Int)
  vote_count!: number;

  @Field(() => String)
  release_date!: string;

  @Field(() => Float)
  popularity!: number;

  @Field(() => Int, { nullable: true })
  view_age?: number;

  @Field(() => String, { nullable: true })
  original_language?: string;

  @Field(() => String, { nullable: true })
  original_title?: string;

  @Field(() => [Int], { nullable: true })
  genre_ids?: number[];
}

@ObjectType()
export class MovieResponse {
  @Field(() => Int)
  page!: number;

  @Field(() => Int)
  total_results!: number;

  @Field(() => Int)
  total_pages!: number;

  @Field(() => [Movie])
  results!: Movie[];
}

@ObjectType()
export class Genre {
  @Field(() => ID)
  id!: number;

  @Field(() => String)
  name!: string;
}

@ObjectType()
export class MovieDetails extends Movie {
  @Field(() => [Genre], { nullable: true })
  genres?: Genre[];

  @Field(() => Int, { nullable: true })
  runtime?: number;

  @Field(() => String, { nullable: true })
  status?: string;

  @Field(() => String, { nullable: true })
  tagline?: string;

  @Field(() => Float, { nullable: true })
  budget?: number;

  @Field(() => Float, { nullable: true })
  revenue?: number;

  @Field(() => String, { nullable: true })
  homepage?: string;

  @Field(() => String, { nullable: true })
  imdb_id?: string;
}
