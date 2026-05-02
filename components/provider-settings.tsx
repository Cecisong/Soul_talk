"use client";

import { useEffect, useState } from "react";
import { zh } from "@/lib/copy/zh";
import { type ProviderPreferences } from "@/lib/types";

const defaultState: ProviderPreferences = {
  kind: "mock",
  source: "environment",
  model: "claude-3-5-sonnet-latest",
  baseUrl: "",
  apiKey: "",
  embeddingsPath: ""
};

export function ProviderSettings({
  value,
  onChange
}: {
  value: ProviderPreferences | null;
  onChange: (provider: ProviderPreferences) => void;
}) {
  const [form, setForm] = useState<ProviderPreferences>(value ?? defaultState);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      return;
    }

    setForm(value);
  }, [value]);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const response = await fetch("/api/settings", { cache: "no-store" });
        const payload = await response.json() as { provider?: ProviderPreferences; error?: string };

        if (!response.ok) {
          throw new Error(payload.error ?? zh.settings.loadFailed);
        }

        if (active && payload.provider) {
          setForm(payload.provider);
          onChange(payload.provider);
        }
      } catch (error) {
        if (active) {
          setMessage(error instanceof Error ? error.message : zh.settings.loadFailed);
        }
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, [onChange]);

  function update<K extends keyof ProviderPreferences>(key: K, nextValue: ProviderPreferences[K]) {
    setForm((current) => ({
      ...current,
      [key]: nextValue
    }));
  }

  async function handleSave() {
    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const payload = await response.json() as { provider?: ProviderPreferences; error?: string };

      if (!response.ok || !payload.provider) {
        throw new Error(payload.error ?? zh.settings.saveFailed);
      }

      setForm(payload.provider);
      onChange(payload.provider);
      setMessage(zh.settings.saved);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : zh.settings.saveFailed);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-[28px] border border-white/60 bg-white/72 p-5 shadow-soft backdrop-blur">
      <h3 className="text-base font-semibold text-ink">{zh.settings.title}</h3>
      <p className="mt-2 text-sm leading-7 text-ink/72">{zh.settings.description}</p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="text-sm text-ink/75">
          <span className="mb-2 block">{zh.settings.provider}</span>
          <select
            value={form.kind}
            onChange={(event) => update("kind", event.target.value as ProviderPreferences["kind"])}
            className="w-full rounded-2xl border border-moss/20 bg-paper/70 px-3 py-3 text-sm text-ink outline-none focus:border-moss/60"
          >
            <option value="mock">{zh.settings.kindOptions.mock}</option>
            <option value="anthropic-compatible">{zh.settings.kindOptions["anthropic-compatible"]}</option>
          </select>
        </label>

        <label className="text-sm text-ink/75">
          <span className="mb-2 block">{zh.settings.source}</span>
          <select
            value={form.source}
            onChange={(event) => update("source", event.target.value as ProviderPreferences["source"])}
            className="w-full rounded-2xl border border-moss/20 bg-paper/70 px-3 py-3 text-sm text-ink outline-none focus:border-moss/60"
          >
            <option value="environment">{zh.settings.sourceOptions.environment}</option>
            <option value="user">{zh.settings.sourceOptions.user}</option>
            <option value="internal-proxy">{zh.settings.sourceOptions["internal-proxy"]}</option>
            <option value="local-model">{zh.settings.sourceOptions["local-model"]}</option>
          </select>
        </label>

        <label className="text-sm text-ink/75">
          <span className="mb-2 block">{zh.settings.model}</span>
          <input
            value={form.model}
            onChange={(event) => update("model", event.target.value)}
            className="w-full rounded-2xl border border-moss/20 bg-paper/70 px-3 py-3 text-sm text-ink outline-none focus:border-moss/60"
          />
        </label>

        <label className="text-sm text-ink/75">
          <span className="mb-2 block">{zh.settings.baseUrl}</span>
          <input
            value={form.baseUrl}
            onChange={(event) => update("baseUrl", event.target.value)}
            placeholder="https://api.example.com"
            className="w-full rounded-2xl border border-moss/20 bg-paper/70 px-3 py-3 text-sm text-ink outline-none focus:border-moss/60"
          />
        </label>

        <label className="text-sm text-ink/75 md:col-span-2">
          <span className="mb-2 block">{zh.settings.apiKey}</span>
          <input
            type="password"
            value={form.apiKey}
            onChange={(event) => update("apiKey", event.target.value)}
            placeholder="sk-..."
            className="w-full rounded-2xl border border-moss/20 bg-paper/70 px-3 py-3 text-sm text-ink outline-none focus:border-moss/60"
          />
        </label>

        <label className="text-sm text-ink/75 md:col-span-2">
          <span className="mb-2 block">{zh.settings.embeddingsPath}</span>
          <input
            value={form.embeddingsPath}
            onChange={(event) => update("embeddingsPath", event.target.value)}
            placeholder="/v1/embeddings"
            className="w-full rounded-2xl border border-moss/20 bg-paper/70 px-3 py-3 text-sm text-ink outline-none focus:border-moss/60"
          />
        </label>
      </div>

      <p className="mt-4 text-xs leading-6 text-ink/60">{zh.settings.helper}</p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/40"
        >
          {isSaving ? zh.settings.saving : zh.settings.save}
        </button>
        {message ? <p className="text-sm text-ink/72">{message}</p> : null}
      </div>
    </section>
  );
}
