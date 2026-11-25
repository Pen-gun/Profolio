import Link from "next/link";

type HashLinkProps = React.ComponentProps<"a"> & { href: string };

/**
 * Links to a section on the home page ("/#work") are rendered as plain anchors.
 * Next's client router appends the hash twice ("/#work#work") when navigating
 * to them from another page; a native anchor scrolls on the home page and does
 * a normal navigation everywhere else.
 */
export function HashLink({ href, ...props }: HashLinkProps) {
  if (href.startsWith("/#") || href.startsWith("#")) return <a href={href} {...props} />;
  return <Link href={href} {...props} />;
}
