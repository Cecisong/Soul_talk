import { NextResponse } from "next/server";
import { getDefaultProviderConfig } from "@/lib/ai/config";
import { getProviderPreferences, saveProviderPreferences } from "@/lib/db/settings-repository";
import { providerConfigSchema } from "@/lib/schemas/chat";

function normalizeDefaults() {
  const defaults = getDefaultProviderConfig();

  return {
    kind: defaults.kind,
    source: defaults.source,
    model: defaults.model,
    baseUrl: defaults.baseUrl ?? "",
    apiKey: defaults.apiKey ?? "",
    embeddingsPath: defaults.embeddingsPath ?? ""
  };
}

export async function GET() {
  try {
    const provider = await getProviderPreferences(normalizeDefaults());
    return NextResponse.json({ provider });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const provider = providerConfigSchema.parse(body);
    const saved = await saveProviderPreferences(provider);

    return NextResponse.json({ provider: saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
