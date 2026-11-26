/**
 * Bolds the lead of a bullet ("Lead: rest of the sentence") so an F-pattern
 * scan picks up the keywords down the left edge. Text without ": " renders as is.
 */
export function LeadText({ text }: { text: string }) {
  const i = text.indexOf(": ");
  if (i === -1 || i > 48) return <>{text}</>;
  return (
    <>
      <strong className="font-semibold text-foreground">{text.slice(0, i)}:</strong> {text.slice(i + 2)}
    </>
  );
}
