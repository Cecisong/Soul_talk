import type { Route } from "next";
import Link from "next/link";
import { zh } from "@/lib/copy/zh";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-12 text-center">
      <div className="rounded-[36px] border border-white/60 bg-white/68 p-8 shadow-soft backdrop-blur md:p-12">
        <p className="text-sm tracking-[0.26em] text-ink/55">{zh.appName}</p>
        <h1 className="mt-4 text-4xl font-semibold leading-tight text-ink md:text-5xl">
          {zh.home.title}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-ink/72 md:text-base">
          {zh.home.description}
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href="/emotion"
            className="rounded-[28px] bg-ink px-6 py-5 text-left text-white transition hover:bg-ink/92"
          >
            <p className="text-sm text-white/70">emotion</p>
            <h2 className="mt-2 text-xl font-semibold">{zh.home.emotionTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-white/78">{zh.home.emotionDesc}</p>
          </Link>
          <Link
            href="/work"
            className="rounded-[28px] border border-moss/20 bg-paper/82 px-6 py-5 text-left text-ink transition hover:bg-white"
          >
            <p className="text-sm text-ink/55">work</p>
            <h2 className="mt-2 text-xl font-semibold">{zh.home.workTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-ink/72">{zh.home.workDesc}</p>
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm text-ink/70">
          <Link href={"/settings" as Route} className="underline-offset-4 hover:underline">
            AI 设置
          </Link>
          <Link href={"/figma" as Route} className="underline-offset-4 hover:underline">
            Figma 双轨工作流
          </Link>
        </div>
      </div>
    </main>
  );
}
