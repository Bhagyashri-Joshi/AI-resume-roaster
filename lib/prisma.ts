import { PrismaClient } from "@prisma/client";

function withPoolerParams(raw?: string): string | undefined {
  if (!raw) return raw;
  try {
    const u = new URL(raw);
    if (u.port === "6543" || u.hostname.includes("pooler")) {
      u.searchParams.set("pgbouncer", "true");
      if (!u.searchParams.has("connection_limit")) {
        u.searchParams.set("connection_limit", "1");
      }
    }
    return u.toString();
  } catch {
    return raw; // unparseable (e.g. unencoded password), leave as is
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: withPoolerParams(process.env.DATABASE_URL),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
