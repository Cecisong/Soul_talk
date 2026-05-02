import { Prisma } from "@prisma/client";
import { prisma, isPrismaEnabled } from "@/lib/db/prisma";
import { readSettingsStore, writeSettingsStore } from "@/lib/db/settings-file-store";
import { type ProviderPreferences } from "@/lib/types";

const DEMO_USER_ID = process.env.DEMO_USER_ID ?? "local-user";

export async function getProviderPreferences(defaults: ProviderPreferences): Promise<ProviderPreferences> {
  if (isPrismaEnabled()) {
    try {
      const profile = await prisma.preferenceProfile.findUnique({
        where: { userId: DEMO_USER_ID }
      });

      if (profile?.payload && typeof profile.payload === "object" && "provider" in profile.payload) {
        return {
          ...defaults,
          ...(profile.payload as { provider: Partial<ProviderPreferences> }).provider
        };
      }
    } catch {
      // Fall back to the local JSON store when Prisma is not ready yet.
    }
  }

  const local = await readSettingsStore();
  return local?.provider ? { ...defaults, ...local.provider } : defaults;
}

export async function saveProviderPreferences(provider: ProviderPreferences): Promise<ProviderPreferences> {
  if (isPrismaEnabled()) {
    try {
      await prisma.user.upsert({
        where: { id: DEMO_USER_ID },
        update: {},
        create: {
          id: DEMO_USER_ID,
          displayName: "Demo User"
        }
      });

      await prisma.preferenceProfile.upsert({
        where: { userId: DEMO_USER_ID },
        update: {
          payload: {
            provider
          } as unknown as Prisma.InputJsonValue
        },
        create: {
          userId: DEMO_USER_ID,
          payload: {
            provider
          } as unknown as Prisma.InputJsonValue
        }
      });

      return provider;
    } catch {
      // Fall back to the local JSON store when Prisma is not ready yet.
    }
  }

  await writeSettingsStore({ provider });
  return provider;
}
