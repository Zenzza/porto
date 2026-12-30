"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Roll } from "@/components/Roll";
import { SectionLink } from "@/components/SectionLink";

/** Keeps the class "show" on an element for as long as `when` holds, checked as the page scrolls. */
export function useShow(ref: RefObject<HTMLElement | null>, when: () => boolean) {
  useEffect(() => {
    const abort = new AbortController();
    const check = () => ref.current?.classList.toggle("show", when());
    addEventListener("scroll", check, { passive: true, signal: abort.signal });
    check();
    return () => abort.abort();
  }, [ref, when]);
}

const pastHalf = () => scrollY > innerHeight / 2;

/** Small arrow pinned to the corner; it comes in once the reader has left the top of the page. */
export function BackToTop() {
  const ref = useRef<HTMLAnchorElement>(null);
  useShow(ref, pastHalf);

  return (
    <SectionLink ref={ref} className="roll btn up" href="#top" aria-label="Back to top">
      <Roll>↑</Roll>
    </SectionLink>
  );
}
