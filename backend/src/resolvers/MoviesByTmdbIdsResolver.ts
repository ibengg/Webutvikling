import "reflect-metadata";
import { Resolver, Query, Arg, Int, ObjectType, Field } from "type-graphql";
import { prisma } from "../db/prisma";
import type { Movie as MovieRow } from "@prisma/client";
import { TMDBService } from "../services/TMDBService";

@ObjectType()
class MovieTMDB {
  @Field(() => Int) id!: number; // TMDb id
  @Field(() => String) title!: string;
  @Field(() => String, { nullable: true }) release_date?: string | null;
  @Field(() => String, { nullable: true }) poster_path?: string | null;
  @Field(() => Number, { nullable: true }) vote_average?: number | null;
  @Field(() => Number, { nullable: true }) vote_count?: number | null;
  @Field(() => Number, { nullable: true }) runtime?: number | null;
  @Field(() => String, { nullable: true }) original_language?: string | null;
}

const mapRowToTMDB = (m: MovieRow): MovieTMDB => ({
  id: m.tmdbId,
  title: m.title,
  release_date: m.year ? `${m.year}-01-01` : null,
  poster_path: m.posterPath ?? null,
  vote_average: null,
  vote_count: null,
  runtime: null,
  original_language: null,
});

@Resolver()
export class MoviesByTmdbIdsResolver {
  @Query(() => [MovieTMDB])
  async moviesByTmdbIds(
    @Arg("ids", () => [Int]) ids: number[]
  ): Promise<MovieTMDB[]> {
    const unique = Array.from(new Set(ids)).filter((n) => Number.isInteger(n) && n > 0);
    if (unique.length === 0) return [];

    // Hent alle som finnes i DB
    const rows = await prisma.movie.findMany({
      where: { tmdbId: { in: unique } },
    });

    // Finn “svake” rader som må berikes
    const needsEnrich = rows.filter(
        (r) =>
            !r.posterPath ||
            !r.year ||
            r.title.startsWith("TMDb "),
        );
    
        if (needsEnrich.length) {
        const svc = new TMDBService();
        for (const r of needsEnrich) {
            try {
            const m =
                (await (svc as any).getMovieDetails?.(r.tmdbId)) ??
                (await (svc as any).getDetails?.(r.tmdbId));
            if (!m) continue;
    
            await prisma.movie.update({
                where: { tmdbId: r.tmdbId },
                data: {
                title: m.title ?? r.title,
                year: m.release_date ? new Date(m.release_date).getFullYear() : r.year,
                posterPath: m.poster_path ?? r.posterPath,
                },
            });
            } catch {
            // ignorer – vi viser det vi har
            }
        }
    }

    // 3) Les igjen (så vi får nye verdier), og behold input-rekkefølgen
    const fresh = await prisma.movie.findMany({
    where: { tmdbId: { in: unique } },
    });
    const byId = new Map(fresh.map((r) => [r.tmdbId, r] as const));

    return unique
      .map((id) => byId.get(id))
      .filter((r): r is MovieRow => Boolean(r))
      .map(mapRowToTMDB);
  }
}
