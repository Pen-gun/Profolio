import { cn } from "@/lib/utils";

type CodeBlockProps = {
  filename: string;
  code: string;
  className?: string;
};

/** Real excerpts from my repos, shown as evidence. Monospace is reserved for this. */
export function CodeBlock({ filename, code, className }: CodeBlockProps) {
  return (
    <figure className={cn("overflow-hidden rounded-lg bg-terminal text-terminal-foreground", className)}>
      <figcaption className="border-b border-white/10 px-4 py-2 font-mono text-xs text-terminal-foreground/70">
        {filename}
      </figcaption>
      <pre className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-relaxed">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
