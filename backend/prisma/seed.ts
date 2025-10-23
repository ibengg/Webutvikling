import { PrismaClient, UserMovieStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type SeedMovie = {
  tmdbId: number;
  title: string;
  year?: number;
  posterPath?: string | null;
};

// Et lite utvalg populære TMDb-filmer
const MOVIES: SeedMovie[] = [
  {
    tmdbId: 550,
    title: "Fight Club",
    year: 1999,
    posterPath: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
  },
  {
    tmdbId: 155,
    title: "The Dark Knight",
    year: 2008,
    posterPath: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
  },
  {
    tmdbId: 680,
    title: "Pulp Fiction",
    year: 1994,
    posterPath: "/dM2w364MScsjFf8pfMbaWUcWrR.jpg",
  },
  {
    tmdbId: 603,
    title: "The Matrix",
    year: 1999,
    posterPath: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
  },
  {
    tmdbId: 278,
    title: "The Shawshank Redemption",
    year: 1994,
    posterPath: "/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
  },
  {
    tmdbId: 238,
    title: "The Godfather",
    year: 1972,
    posterPath: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
  },
  {
    tmdbId: 120,
    title: "The Lord of the Rings: The Fellowship of the Ring",
    year: 2001,
    posterPath: "/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg",
  },
  {
    tmdbId: 121,
    title: "The Lord of the Rings: The Two Towers",
    year: 2002,
    posterPath: "/rrGlNlzFTrXFNGXsD7NNlxq4BPb.jpg",
  },
  {
    tmdbId: 122,
    title: "The Lord of the Rings: The Return of the King",
    year: 2003,
    posterPath: "/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg",
  },
  {
    tmdbId: 1891,
    title: "The Empire Strikes Back",
    year: 1980,
    posterPath: "/2l05cFWJacyIsTpsqSgH0wQXe4V.jpg",
  },
  {
    tmdbId: 11,
    title: "Star Wars",
    year: 1977,
    posterPath: "/6FfCtAuVAW8XJjZ7eWeLibRLWTw.jpg",
  },
  {
    tmdbId: 603692,
    title: "John Wick: Chapter 4",
    year: 2023,
    posterPath: "/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg",
  },
  {
    tmdbId: 315162,
    title: "Puss in Boots: The Last Wish",
    year: 2022,
    posterPath: "/kuf6dutpsT0vSVehic3EZIqkOBt.jpg",
  },
  {
    tmdbId: 27205,
    title: "Inception",
    year: 2010,
    posterPath: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  },
  {
    tmdbId: 157336,
    title: "Interstellar",
    year: 2014,
    posterPath: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
  },
  {
    tmdbId: 299534,
    title: "Avengers: Endgame",
    year: 2019,
    posterPath: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
  },
  {
    tmdbId: 497,
    title: "The Green Mile",
    year: 1999,
    posterPath: "/velWPhVMQeQKcxggNEU8YmIo52R.jpg",
  },
  {
    tmdbId: 424,
    title: "Schindler's List",
    year: 1993,
    posterPath: "/sF1U4EUQS8YHUYjNl3pMGNIQyr0.jpg",
  },
  {
    tmdbId: 424694,
    title: "Bohemian Rhapsody",
    year: 2018,
    posterPath: "/lHu1wtNaczFPGFDTrjCSzeLPTKN.jpg",
  },
  {
    tmdbId: 829280,
    title: "Wonka",
    year: 2023,
    posterPath: "/qhb1qOilapbapxWQn9jtRCMwXJF.jpg",
  },
];

function randInt(min: number, max: number): number {
  // inkl. min, inkl. max
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sampleUnique<T>(arr: T[], n: number): T[] {
  const copy = arr.slice();
  const out: T[] = [];
  const take = Math.min(n, copy.length);
  for (let i = 0; i < take; i++) {
    const idx = randInt(0, copy.length - 1);
    out.push(copy[idx]);
    copy.splice(idx, 1);
  }
  return out;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function ensureMovies(): Promise<
  Map<number, { id: string; tmdbId: number }>
> {
  const map = new Map<number, { id: string; tmdbId: number }>();
  for (const m of MOVIES) {
    const rec = await prisma.movie.upsert({
      where: { tmdbId: m.tmdbId },
      update: {},
      create: {
        tmdbId: m.tmdbId,
        title: m.title,
        year: m.year ?? null,
        posterPath: m.posterPath ?? null,
      },
    });
    map.set(rec.tmdbId, { id: rec.id, tmdbId: rec.tmdbId });
  }
  return map;
}

async function upsertUserMovie(
  userId: string,
  movieId: string,
  status: UserMovieStatus,
  rating?: number | null,
  watchedAt?: Date | null,
  review?: string | null,
) {
  await prisma.userMovie.upsert({
    where: { userId_movieId: { userId, movieId } },
    update: {
      status,
      rating: rating ?? null,
      watchedAt: watchedAt ?? null,
      review: review ?? null,
    },
    create: {
      userId,
      movieId,
      status,
      rating: rating ?? null,
      watchedAt: watchedAt ?? null,
      review: review ?? null,
    },
  });
}

async function seedUserWithRandomLists(
  userId: string,
  movieMap: Map<number, { id: string; tmdbId: number }>,
) {
  // Plukk 6–12 tilfeldige filmer totalt
  const total = randInt(6, 12);
  const picks = sampleUnique(Array.from(movieMap.values()), total);

  // Del dem i watched og wishlist
  const watchedCount = randInt(3, Math.max(3, total - 3));
  const watched = picks.slice(0, watchedCount);
  const wishlist = picks.slice(watchedCount);

  // WATCHED: legg på rating 1–5 og watchedAt siste 730 dager
  for (const m of watched) {
    const rating = randInt(2, 5); // litt snill rating :)
    const daysAgo = randInt(1, 730);
    const watchedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    await upsertUserMovie(userId, m.id, "WATCHED", rating, watchedAt, null);
  }

  // WISHLIST: uten rating
  for (const m of wishlist) {
    await upsertUserMovie(userId, m.id, "WISHLIST", null, null, null);
  }
}

/**
 * For hver bruker: velg 0–15 tilfeldige andre brukere og opprett follow-relasjoner.
 * Bruker UserFollows (followerID, followingID)
 */
async function seedFollowsForUsers(userIds: string[]) {
  for (const me of userIds) {
    const others = shuffle(userIds.filter((u) => u !== me));
    const followCount = randInt(0, Math.min(15, others.length));
    const targets = others.slice(0, followCount);

    await prisma.userFollows.createMany({
      data: targets.map((target) => ({ followerID: me, followingID: target })),
      skipDuplicates: true,
    });
  }
}

async function main() {
  console.info("🌱 Starting seed...");

  // Base users
  const testPassword = await bcrypt.hash("Test1234!", 10);
  const demoPassword = await bcrypt.hash("Demo1234!", 10);

  const testUser = await prisma.user.upsert({
    where: { email: "test@example.com" },
    update: { password: testPassword },
    create: {
      email: "test@example.com",
      password: testPassword,
      name: "Test User",
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: { password: demoPassword },
    create: {
      email: "demo@example.com",
      password: demoPassword,
      name: "Demo User",
    },
  });

  console.info("👤 Base users:", {
    testUser: testUser.email,
    demoUser: demoUser.email,
  });

  // Sørg for at filmene finnes i Movie-tabellen
  const movieMap = await ensureMovies();

  // Eksempel: hold på dine to spesifikke koblinger fra før
  const fightClub = movieMap.get(550)!;
  const darkKnight = movieMap.get(155)!;

  await upsertUserMovie(
    testUser.id,
    fightClub.id,
    "WATCHED",
    9,
    new Date("2024-01-15"),
    "Amazing movie!",
  );
  await upsertUserMovie(
    testUser.id,
    darkKnight.id,
    "WISHLIST",
    null,
    null,
    null,
  );

  // Gi demoUser også noe innhold
  const demoPicks = sampleUnique(Array.from(movieMap.values()), 5);
  for (let i = 0; i < demoPicks.length; i++) {
    if (i < 3) {
      await upsertUserMovie(
        demoUser.id,
        demoPicks[i].id,
        "WATCHED",
        randInt(7, 10),
        new Date(Date.now() - randInt(10, 500) * 86400000),
        null,
      );
    } else {
      await upsertUserMovie(
        demoUser.id,
        demoPicks[i].id,
        "WISHLIST",
        null,
        null,
        null,
      );
    }
  }

  // --- Generate many fake users ---
  console.info("👥 Creating additional users...");
  const extraUsersCount = 20;
  const basePassword = await bcrypt.hash("User1234!", 10);

  const fakeNames = [
    "Alice",
    "Bob",
    "Charlie",
    "Diana",
    "Ethan",
    "Fiona",
    "George",
    "Hannah",
    "Isaac",
    "Julia",
    "Kevin",
    "Laura",
    "Michael",
    "Nina",
    "Oscar",
    "Paula",
    "Quentin",
    "Rachel",
    "Simon",
    "Tina",
  ];

  const createdUsers: { id: string; email: string; name: string | null }[] = [];

  for (let i = 0; i < extraUsersCount; i++) {
    const name = fakeNames[i % fakeNames.length];
    const email = `${name.toLowerCase()}${i}@example.com`;

    const u = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, password: basePassword, name },
    });

    createdUsers.push({ id: u.id, email: u.email, name: u.name });
  }

  console.info(`✅ Created or ensured ${createdUsers.length} additional users`);

  // Gi hver ekstra bruker et tilfeldig sett filmer i watched/wishlist
  console.info("🎬 Populating extra users with movies...");
  for (const u of createdUsers) {
    await seedUserWithRandomLists(u.id, movieMap);
  }

  // Follow-seeding for alle brukere (inkl. base-brukere)
  const allUserIds = [
    testUser.id,
    demoUser.id,
    ...createdUsers.map((u) => u.id),
  ];
  console.info("🔗 Seeding follow relationships...");
  await seedFollowsForUsers(allUserIds);

  console.info("\n✅ Seed completed!");
  console.info("Test accounts:");
  console.info("  Email: test@example.com, Password: Test1234!");
  console.info("  Email: demo@example.com, Password: Demo1234!");
  console.info(
    "  Extra users: alice0@example.com → tina19@example.com, Password: User1234!",
  );
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
