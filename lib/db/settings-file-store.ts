import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { type ProviderPreferences } from "@/lib/types";

const settingsPath = path.join(process.cwd(), "data", "settings.json");

interface SettingsStoreShape {
  provider: ProviderPreferences;
}

export async function readSettingsStore(): Promise<SettingsStoreShape | null> {
  try {
    const raw = await readFile(settingsPath, "utf8");
    return JSON.parse(raw) as SettingsStoreShape;
  } catch {
    return null;
  }
}

export async function writeSettingsStore(settings: SettingsStoreShape): Promise<void> {
  await mkdir(path.dirname(settingsPath), { recursive: true });
  await writeFile(settingsPath, JSON.stringify(settings, null, 2), "utf8");
}
