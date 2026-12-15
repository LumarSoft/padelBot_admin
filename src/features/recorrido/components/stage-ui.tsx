import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Sizes are in rem on purpose: the tour sets the root font size from the window
 * (1280×720 → 16px, 1920×1080 → 24px), so the whole stage scales as one piece.
 */

/** The one sentence of a step. */
export function Headline({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2
      className={cn(
        "font-display text-chalk text-[3.4rem] font-extrabold tracking-[-0.005em] text-balance uppercase",
        className,
        // Last: a size passed from outside would drop a line height set before it.
        "leading-[0.94]",
      )}
    >
      {children}
    </h2>
  );
}

export function Accent({ children }: { children: ReactNode }) {
  return <span className="text-ball">{children}</span>;
}

/** Supporting line under a headline. */
export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-fog text-[1.35rem] leading-snug text-pretty", className)}>{children}</p>;
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("bg-ink-raised ring-chalk/12 rounded-2xl p-6 ring-1", className)}>
      {children}
    </div>
  );
}

/** Opening card of an iteration: its number, its name and the requirements it covers. */
export function IterationTitle({
  number,
  name,
  children,
  requirements,
}: {
  number: 1 | 2;
  name: ReactNode;
  children: ReactNode;
  requirements: readonly { code: string; name: string }[];
}) {
  return (
    <div className="grid h-full grid-cols-[auto_1fr] items-center gap-14">
      <p
        aria-hidden
        className="font-display text-ball animate-scale-in text-[30rem] leading-[0.78] font-black tracking-[-0.04em]"
      >
        {number}
      </p>
      <div className="animate-fade-up flex flex-col gap-7">
        <p className="text-fog text-[1.6rem] font-medium">Iteración {number}</p>
        <Headline className="-mt-4 text-[5.4rem]">{name}</Headline>
        <Lead className="max-w-[38rem] text-[1.6rem]">{children}</Lead>
        <ul className="flex flex-wrap gap-3">
          {requirements.map((item) => (
            <li
              key={item.code}
              className="ring-chalk/25 flex items-baseline gap-2.5 rounded-full px-5 py-2 text-[1.2rem] ring-1"
            >
              <span className="text-ball font-mono text-[1.05rem] font-semibold">{item.code}</span>
              {item.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
