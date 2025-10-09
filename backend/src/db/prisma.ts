// src/db/prisma.ts
import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __prisma__: PrismaClient | undefined;
}

export const prisma =
  global.__prisma__ ??
  new PrismaClient({
    log: ["error", "warn"], // legg til "query" ved behov
  });

if (process.env.NODE_ENV !== "production") {
  global.__prisma__ = prisma;
}
