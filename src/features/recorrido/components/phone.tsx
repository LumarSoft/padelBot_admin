import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PadelBall } from "@/components/ui/padel-ball";
import { WaText } from "@/features/conversations/components/wa-text";
import type { ChatMessage } from "@/features/recorrido/lib/story";

/** The phone's shell. Its colors are fixed: the projector sees WhatsApp's light theme. */
export function PhoneFrame({
  title,
  subtitle,
  avatar,
  children,
  className,
}: {
  title: string;
  subtitle: string;
  avatar?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "ring-chalk/20 flex flex-col rounded-[2.2rem] bg-black p-2 shadow-[0_2rem_4rem_-1.5rem_rgb(0_0_0/0.9)] ring-1",
        className,
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.75rem] bg-[#efeae2] text-[#111b21]">
        <div className="flex items-center gap-2.5 border-b border-black/10 bg-[#f0f2f5] px-4 py-2.5">
          {avatar ?? (
            <span className="bg-ink flex size-9 shrink-0 items-center justify-center rounded-full">
              <PadelBall className="size-5" />
            </span>
          )}
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[1.05rem] font-semibold">{title}</span>
            <span className="block truncate text-[0.85rem] text-[#54656f]">{subtitle}</span>
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Initial({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-[#00705a] text-[1rem] font-semibold text-white",
        className,
      )}
    >
      {name.charAt(0)}
    </span>
  );
}

function Typing() {
  return (
    <div
      aria-hidden
      className="tour-typing flex w-fit gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm"
    >
      <span className="size-2 rounded-full bg-[#8696a0]" />
      <span className="size-2 rounded-full bg-[#8696a0]" />
      <span className="size-2 rounded-full bg-[#8696a0]" />
    </div>
  );
}

/**
 * A chat seen from the player's phone: theirs on the right, the bot on the left. The last
 * message always stays in view; the old ones slide out at the top.
 */
export function Chat({
  messages,
  typing = false,
  className,
}: {
  messages: readonly ChatMessage[];
  typing?: boolean;
  className?: string;
}) {
  return (
    <ol
      className={cn(
        "flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden p-3 text-[1rem] leading-[1.32]",
        className,
      )}
    >
      {messages.map((message, index) => (
        <li
          key={index}
          className={cn(
            "animate-fade-up max-w-[92%] shrink-0 rounded-2xl px-3 py-2 whitespace-pre-line shadow-sm",
            message.from === "player"
              ? "self-end rounded-br-md bg-[#d9fdd3]"
              : "self-start rounded-bl-md bg-white",
          )}
        >
          <WaText text={message.text} />
        </li>
      ))}
      {typing && (
        <li>
          <Typing />
        </li>
      )}
    </ol>
  );
}
