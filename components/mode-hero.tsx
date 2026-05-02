import { type VersionMode } from "@/lib/types";
import { zh } from "@/lib/copy/zh";

export function ModeHero({ mode }: { mode: VersionMode }) {
  const copy = mode === "emotion"
    ? {
        eyebrow: zh.hero.emotionEyebrow,
        title: zh.hero.emotionTitle,
        description: zh.hero.emotionDescription
      }
    : {
        eyebrow: zh.hero.workEyebrow,
        title: zh.hero.workTitle,
        description: zh.hero.workDescription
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
