"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { zh } from "@/lib/copy/zh";
import { modeCopy } from "@/lib/utils/mode";
import { type VersionMode } from "@/lib/types";

export function ModeSwitcher({ currentMode }: { currentMode: VersionMode }) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-3 rounded-[28px] border border-white/60 bg-white/70 p-4 shadow-soft backdrop-blur">
      <div>
        <p className="text-sm text-ink/65">{zh.modeSwitcher.eyebrow}</p>
        <h2 className="mt-1 text-lg font-semibold text-ink">{zh.modeSwitcher.title}</h2>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {(["emotion", "work"] as VersionMode[]).map((mode) => {
          const active = currentMode === mode;

          return (
            <Link
              key={mode}
              href={mode === "emotion" ? "/emotion" : "/work"}
              className={[
                "rounded-3xl border p-4 transition",
                active
                  ? "border-transparent bg-ink text-white"
                  : "border-moss/20 bg-paper/80 text-ink hover:border-moss/50 hover:bg-white"
              ].join(" ")}
              aria-current={pathname === (mode === "emotion" ? "/emotion" : "/work") ? "page" : undefined}
            >
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold">{modeCopy[mode].label}</span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs">
                  {active ? zh.modeSwitcher.current : zh.modeSwitcher.switch}
                </span>
              </div>
              <p className={["mt-2 text-sm leading-6", active ? "text-white/80" : "text-ink/72"].join(" ")}>
                {modeCopy[mode].description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
