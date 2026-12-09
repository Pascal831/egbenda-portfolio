import { isPlaceholder } from "@/content/profile";
import { cn } from "@/lib/utils";

/**
 * External link that refuses to render a broken URL: if the href is still a
 * [placeholder] or empty, it shows a clearly marked "pending" label instead.
 */
export function SmartLink({
  href,
  children,
  className,
}: {
  href?: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (isPlaceholder(href)) {
    return (
      <span className={cn(className, "cursor-not-allowed placeholder-mark")} title="Add this link in profile.ts">
        {children} <span className="sr-only">(link not added yet)</span>
      </span>
    );
  }
  const external = /^https?:\/\//.test(href!);
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
