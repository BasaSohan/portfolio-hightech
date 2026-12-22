"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import type { MouseEvent, ReactNode, RefObject } from "react";
import { navigateWithTransition } from "@/lib/view-transition";

/**
 * Full-card link that hands the cover over to the case-study page with the
 * View Transitions API. Normal clicks, keyboard, middle clicks and modified
 * clicks all keep working like a plain Next Link.
 */
export function SharedCoverLink({
  href,
  label,
  className,
  coverRef,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  coverRef: RefObject<HTMLElement | null>;
  children?: ReactNode;
}) {
  const router = useRouter();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const cover = coverRef.current;
    if (!cover) return;

    event.preventDefault();
    cover.style.viewTransitionName = "project-cover";
    navigateWithTransition((target) => router.push(target), href, cover);
  };

  return (
    <Link href={href} onClick={onClick} className={className} aria-label={label}>
      {children}
    </Link>
  );
}
