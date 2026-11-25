import { cn } from "@/lib/utils";

export type Status = "running" | "learning" | "queued";

const tone: Record<Status, string> = {
  running: "bg-running",
  learning: "bg-learning",
  queued: "bg-queued",
};

export function StatusDot({ status, pulse = false, className }: { status: Status; pulse?: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)} aria-hidden>
      {pulse && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", tone[status])} />}
      <span className={cn("relative inline-flex size-2 rounded-full", tone[status])} />
    </span>
  );
}
