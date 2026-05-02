import type { Route } from "next";
import Link from "next/link";
import { zh } from "@/lib/copy/zh";

const figmaTargets = [
  { path: "/" as Route, label: zh.figma.targets.home },
  { path: "/emotion" as Route, label: zh.figma.targets.emotion },
  { path: "/work" as Route, label: zh.figma.targets.work },
  { path: "/settings" as Route, label: zh.figma.targets.settings }
] as const;

export default function FigmaWorkflowPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-8 md:px-8">
      <section className="rounded-[32px] border border-white/60 bg-white/70 p-6 shadow-soft backdrop-blur">
        <p className="text-sm tracking-[0.24em] text-ink/55">{zh.appName}</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink md:text-4xl">{zh.figma.title}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-ink/72">{zh.figma.description}</p>
      </section>

      <section className="rounded-[28px] border border-white/60 bg-white/72 p-5 shadow-soft backdrop-blur">
        <h2 className="text-base font-semibold text-ink">{zh.figma.targetsTitle}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {figmaTargets.map((target) => (
            <Link
              key={target.path}
              href={target.path}
              className="rounded-[24px] border border-moss/20 bg-paper/75 p-4 transition hover:border-moss/45 hover:bg-white"
            >
              <p className="text-sm font-semibold text-ink">{target.label}</p>
              <p className="mt-2 text-sm text-ink/68">{target.path}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-[28px] border border-white/60 bg-white/72 p-5 shadow-soft backdrop-blur">
        <h2 className="text-base font-semibold text-ink">{zh.figma.stepsTitle}</h2>
        <ol className="mt-4 space-y-3 text-sm leading-7 text-ink/76">
          {zh.figma.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
