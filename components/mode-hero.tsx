import { type VersionMode } from "@/lib/types";

export function ModeHero({ mode }: { mode: VersionMode }) {
  const copy = mode === "emotion"
    ? {
        eyebrow: "emotion mode",
        title: "A gentle place to look back on how you have been feeling lately.",
        description: "The focus is not what you finished today. It is the emotional pattern, pressure sources, and recovery signals across a stretch of time."
      }
    : {
        eyebrow: "work mode",
        title: "Turn a tangled stretch of work into lighter, clearer stages.",
        description: "This is not a task manager. It is a work-sorting space that stays emotionally friendly while surfacing timeline, blockers, and growth rhythm."
      };

  return (
    <section className="rounded-[32px] border border-white/60 bg-white/65 p-6 shadow-soft backdrop-blur">
      <p className="text-sm tracking-[0.24em] text-ink/55">{copy.eyebrow}</p>
      <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight text-ink md:text-4xl">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/72 md:text-base">
        {copy.description}
      </p>
    </section>
  );
}
