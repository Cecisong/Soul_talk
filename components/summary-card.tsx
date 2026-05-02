"use client";

import { zh } from "@/lib/copy/zh";
import { type ModeCardData, type VersionMode } from "@/lib/types";

export function SummaryCard({
  mode,
  summary
}: {
  mode: VersionMode;
  summary: ModeCardData | null;
}) {
  if (!summary) {
    return (
      <section className="rounded-[28px] border border-white/60 bg-white/68 p-5 shadow-soft backdrop-blur">
        <h3 className="text-base font-semibold text-ink">{zh.summary.emptyTitle}</h3>
        <p className="mt-3 text-sm leading-7 text-ink/72">
          {zh.summary.emptyDescription}
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-[28px] border border-white/60 bg-white/72 p-5 shadow-soft backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-ink/60">{mode === "emotion" ? zh.summary.emotionTitle : zh.summary.workTitle}</p>
          <h3 className="mt-1 text-xl font-semibold text-ink">{summary.title}</h3>
        </div>
        <span className="rounded-full bg-peach/55 px-3 py-1 text-xs text-ink">{summary.highlightLabel}</span>
      </div>

      <p className="mt-4 rounded-3xl bg-paper/75 px-4 py-3 text-sm leading-7 text-ink">
        {summary.gentleResponse}
      </p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-moss/20 bg-paper/55 p-4">
          <h4 className="text-sm font-semibold text-ink">{zh.summary.keyPoints}</h4>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-ink/78">
            {summary.keyPoints.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-moss/20 bg-paper/55 p-4">
          <h4 className="text-sm font-semibold text-ink">{summary.highlightLabel}</h4>
          <p className="mt-3 text-sm leading-7 text-ink/78">{summary.highlightContent}</p>
          <div className="mt-4 rounded-2xl bg-white/80 px-3 py-3 text-sm leading-6 text-ink/80">
            <span className="font-medium">{zh.summary.nextStep}</span>
            {summary.nextStep}
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-3xl border border-moss/20 bg-white/70 p-4">
        <h4 className="text-sm font-semibold text-ink">{zh.summary.stageFocus}</h4>
        <p className="mt-2 text-sm leading-7 text-ink/76">{summary.stageFocus}</p>
      </div>

      {"timeline" in summary ? (
        <div className="mt-4 rounded-3xl border border-lake/25 bg-lake/10 p-4">
          <h4 className="text-sm font-semibold text-ink">{zh.summary.timeline}</h4>
          <div className="mt-3 space-y-3">
            {summary.timeline.map((item) => (
              <div key={item.label} className="rounded-2xl bg-white/80 px-4 py-3">
                <p className="text-sm font-medium text-ink">{item.label}</p>
                <p className="mt-1 text-sm leading-6 text-ink/76">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-clay/20 bg-peach/18 p-4">
            <h4 className="text-sm font-semibold text-ink">{zh.summary.pressure}</h4>
            <ul className="mt-3 space-y-2 text-sm leading-7 text-ink/78">
              {summary.pressureSources.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-moss/20 bg-moss/10 p-4">
            <h4 className="text-sm font-semibold text-ink">{zh.summary.recovery}</h4>
            <ul className="mt-3 space-y-2 text-sm leading-7 text-ink/78">
              {summary.recoverySignals.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
