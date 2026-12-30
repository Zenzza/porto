"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

interface SectionLinkProps extends Omit<ComponentProps<typeof Link>, "href"> {
  /** "/#work" for a section of the home page, "/work" for a page, "#top" or "#id" on any page. */
  href: string;
}

/**
 * Next's Link ignores a second click on the hash that is already in the address bar, and smooth
 * scrolling set in CSS would also animate the Back button. So glide here, only on a click.
 */
export function SectionLink({ href, ...props }: SectionLinkProps) {
  const glide = (event: MouseEvent) => {
    if (!href.includes("#") || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const hash = href.slice(href.indexOf("#"));
    // Next keeps earlier pages in the DOM, hidden, and they can hold the same id.
    const target =
      href === "#top"
        ? document.body
        : [...document.querySelectorAll<HTMLElement>(hash)].find((part) => part.checkVisibility());
    if (!target) {
      return;
    }
    event.preventDefault();
    // Back returns from the section. The address stays without the hash, see PageChange in SiteHeader.
    if (href.startsWith("/") && history.state?.section !== hash) {
      history.pushState({ section: hash }, "", location.pathname);
    }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: calm ? "instant" : "smooth" });
    // The next Tab continues from the section, as with a native hash link.
    target.focus({ preventScroll: true });
  };

  return <Link href={href} onClick={glide} {...props} />;
}
