"use client";

"use client";

import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import { ProviderSettings } from "@/components/provider-settings";
import { zh } from "@/lib/copy/zh";
import { type ProviderPreferences } from "@/lib/types";

export default function SettingsPage() {
  const [provider, setProvider] = useState<ProviderPreferences | null>(null);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 px-4 py-8 md:px-8">
      <section className="rounded-[32px] border border-white/60 bg-white/70 p-6 shadow-soft backdrop-blur">
        <p className="text-sm tracking-[0.24em] text-ink/55">{zh.appName}</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink md:text-4xl">
          AI provider \u8bbe\u7f6e
        </h1>
        <p className="mt-4 text-sm leading-7 text-ink/72">
          \u8fd9\u91cc\u4e13\u95e8\u7528\u6765\u7ba1\u7406 provider \u7c7b\u578b\u3001base URL\u3001API key \u548c\u6a21\u578b\u914d\u7f6e\u3002
          \u804a\u5929\u9875\u4e5f\u4f1a\u76f4\u63a5\u8bfb\u53d6\u8fd9\u4e9b\u8bbe\u7f6e\u3002
        </p>
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-4">
            <Link href={"/emotion" as Route} className="text-sm text-ink/75 underline-offset-4 hover:underline">
              \u8fd4\u56de\u5bf9\u8bdd
            </Link>
            <Link href={"/figma" as Route} className="text-sm text-ink/75 underline-offset-4 hover:underline">
              Figma \u53cc\u8f68\u5de5\u4f5c\u6d41
            </Link>
          </div>
        </div>
      </section>

      <ProviderSettings value={provider} onChange={setProvider} />
    </main>
  );
}
