import { ObjectType, Field, ID, Float, Int } from "type-graphql";

@ObjectType()
export class Movie {
  @Field(() => ID)
  id!: number;

  @Field()
  title!: string;

  @Field({ nullable: true })
  overview!: string;

  @Field({ nullable: true })
  poster_path!: string;

  @Field({ nullable: true })
  backdrop_path!: string;

  @Field(() => Float)
  vote_average!: number;

  @Field(() => Int)
  vote_count!: number;

  @Field()
  release_date!: string;

  @Field(() => Float)
    popularity!: number;

  @Field()
  view_age!: number;

  @Field({ nullable: true })
  original_language?: string;

  @Field({ nullable: true })
  original_title?: string;

  @Field(() => [Int], { nullable: true })
  genre_ids?: number[];
}

@ObjectType()
export class MovieResponse {
  @Field(() => Int)
  page?: number;

  @Field(() => Int)
  total_results?: number;

  @Field(() => Int)
  total_pages?: number;

  @Field(() => [Movie])
  results?: Movie[];
}

@ObjectType()
export class Genre {
  @Field(() => ID)
  id?: number;

  @Field()
  name?: string;
}

@ObjectType()
export class MovieDetails extends Movie {
  @Field(() => [Genre], { nullable: true })
  genres?: Genre[];

  @Field({ nullable: true })
  runtime?: number;

  @Field({ nullable: true })
  status?: string;

  @Field({ nullable: true })
  tagline?: string;

  @Field(() => Float, { nullable: true })
  budget?: number;

  @Field(() => Float, { nullable: true })
  revenue?: number;

  @Field({ nullable: true })
  homepage?: string;

  @Field({ nullable: true })
  imdb_id?: string;
}