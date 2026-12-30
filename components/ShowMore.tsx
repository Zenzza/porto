"use client";

import { useRef } from "react";
import { useShow } from "@/components/BackToTop";
import { SectionLink } from "@/components/SectionLink";

const atTop = () => scrollY < 40;

/** Arrow at the bottom of the first screen that leads on to the rest; it goes once the reader scrolls. */
export function ShowMore({ href }: { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useShow(ref, atTop);

  return (
    <SectionLink ref={ref} className="more" href={href} lang="en">
      Show more
      <i />
    </SectionLink>
  );
}
