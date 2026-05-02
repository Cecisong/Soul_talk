import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __soulTalkPrisma__: PrismaClient | undefined;
}

export const prisma =
  global.__soulTalkPrisma__ ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  global.__soulTalkPrisma__ = prisma;
}

export function isPrismaEnabled() {
  return (process.env.DATA_LAYER ?? "prisma") !== "file";
}
