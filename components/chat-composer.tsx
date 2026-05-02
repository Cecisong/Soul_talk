"use client";

import { useState } from "react";

export function ChatComposer({
  disabled,
  onSubmit
}: {
  disabled?: boolean;
  onSubmit: (value: string) => Promise<void>;
}) {
  const [value, setValue] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next = value.trim();
    if (!next || disabled) {
      return;
    }

    await onSubmit(next);
    setValue("");
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[28px] border border-white/60 bg-white/75 p-4 shadow-soft backdrop-blur">
      <label className="mb-3 block text-sm text-ink/70">
        You can be brief, messy, or fragmented. We can start with the part that feels heaviest right now.
      </label>
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        rows={5}
        placeholder="For example: I have been tired lately, and work feels tangled. I do not know what to sort first."
        className="w-full resize-none rounded-3xl border border-moss/20 bg-paper/70 p-4 text-sm leading-7 text-ink outline-none transition focus:border-moss/60 focus:bg-white"
      />
      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-xs text-ink/55">This stays outside enterprise chat tools and avoids monitoring-style analysis.</p>
        <button
          type="submit"
          disabled={disabled}
          className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/40"
        >
          {disabled ? "Sorting..." : "Start"}
        </button>
      </div>
    </form>
  );
}
