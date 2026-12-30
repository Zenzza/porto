"use client";

import { useEffect, useRef } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A sentence that lights up word by word while its section is pinned. */
export function Statement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const say = ref.current;
    const about = say?.closest("section");
    if (!say || !about) {
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const words = [...say.querySelectorAll("span")];
    let raf = 0;

    const paint = () => {
      raf = 0;
      const rect = about.getBoundingClientRect();
      // With 3D the last part of the section belongs to the zoom into the product.
      const tail = document.documentElement.classList.contains("no-gl") ? 0.9 : 2.05;
      const read = calm.matches
        ? 1
        : clamp((innerHeight * 0.3 - rect.top) / (rect.height - innerHeight * tail));
      words.forEach((word, i) => {
        const lit = 0.24 + 0.76 * clamp((read * 1.12 * words.length - i) / 1.6);
        word.style.setProperty("--lit", lit.toFixed(3));
      });
    };
    const wake = () => {
      raf ||= requestAnimationFrame(paint);
    };

    addEventListener("scroll", wake, { passive: true, signal });
    addEventListener("resize", wake, { signal });
    calm.addEventListener("change", wake, { signal });
    wake();
    return () => {
      abort.abort();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <p className="say" ref={ref}>
      {text.split("*").map((part, i) => {
        const words = part
          .split(/(\s+)/)
          .map((word, k) => (word.trim() ? <span key={k}>{word}</span> : word));
        return i % 2 ? <b key={i}>{words}</b> : words;
      })}
    </p>
  );
}
