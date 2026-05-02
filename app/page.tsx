import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-12 text-center">
      <div className="rounded-[36px] border border-white/60 bg-white/68 p-8 shadow-soft backdrop-blur md:p-12">
        <p className="text-sm tracking-[0.26em] text-ink/55">Xin Qing Xiao Wo</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight text-ink md:text-5xl">
          A private AI nook for looking back on a stretch of your work and feelings.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-ink/72 md:text-base">
          The Mini build focuses on a real closed loop: mode switching, dialogue, stage summaries, work sorting, and a gentle result card. The switch changes routing, prompts, and output shape together.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href="/emotion"
            className="rounded-[28px] bg-ink px-6 py-5 text-left text-white transition hover:bg-ink/92"
          >
            <p className="text-sm text-white/70">emotion</p>
            <h2 className="mt-2 text-xl font-semibold">Enter emotion mode</h2>
            <p className="mt-2 text-sm leading-6 text-white/78">Stage emotion summaries, pressure-source review, and recovery reflection.</p>
          </Link>
          <Link
            href="/work"
            className="rounded-[28px] border border-moss/20 bg-paper/82 px-6 py-5 text-left text-ink transition hover:bg-white"
          >
            <p className="text-sm text-ink/55">work</p>
            <h2 className="mt-2 text-xl font-semibold">Enter work mode</h2>
            <p className="mt-2 text-sm leading-6 text-ink/72">Project timeline, personal work sorting, and growth-oriented review.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
