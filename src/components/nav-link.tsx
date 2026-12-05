"use client";

import { usePathname } from "next/navigation";
import { ActionLink } from "@/components/ui/link";

/**
 * One navigation row, wherever a nav list renders it: the desktop bar, a
 * dropdown panel, the mobile drawer and the footer column all pass the same
 * page here and get the same link, the same current-page cue and the same
 * label. The `NavLink` re-export in `components/ui/link.tsx` points here.
 *
 * The row styles a `variant="nav"` link only; a disclosure trigger composes
 * the same classes itself so it can carry `aria-expanded`.
 */
export function NavLink({
  href,
  label,
  onClick,
  className,
}: {
  href: string;
  label: string;
  /** Close the drawer after a row is chosen; absent in the bar and menus. */
  onClick?: () => void;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <ActionLink
      href={href}
      variant="nav"
      aria-current={pathname === href ? "page" : undefined}
      onClick={onClick}
      className={className}
    >
      {label}
    </ActionLink>
  );
}
