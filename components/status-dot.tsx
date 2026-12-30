import { cn } from "@/lib/utils";

export type Status = "running" | "learning" | "queued";

const tone: Record<Status, string> = {
  running: "bg-running",
  learning: "bg-learning",
  queued: "bg-queued",
};

export function StatusDot({ status, className }: { status: Status; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)} aria-hidden>
      <span className={cn("relative inline-flex size-2 rounded-full", tone[status])} />
    </span>
  );
}
