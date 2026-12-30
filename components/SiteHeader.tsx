"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { SectionLink } from "@/components/SectionLink";
import { PROFILE } from "@/data/portfolio";

const PAGES = [
  { label: "Home", href: "/#top" },
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  { label: "Contact", href: "/contact" },
] as const;

/** Apart and in Suspense, because the path of an unlisted project is not known at build time. */
function PageChange({ wake }: { wake: RefObject<(() => void) | null> }) {
  const pathname = usePathname();
  useEffect(() => {
    wake.current?.();
    // The page is at its section by now. With a hash left in the address, the browser would go there
    // again on Back instead of to the place the reader left.
    if (location.hash) {
      history.replaceState(history.state, "", pathname);
    }
  }, [pathname, wake]);
  return null;
}

/**
 * Solid blocks hanging from the top edge. The one for the current page hangs lower.
 * Part of the layout, so it moves on from where it is when the page changes.
 */
export function SiteHeader() {
  const ref = useRef<HTMLElement>(null);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const nav = ref.current;
    const logo = nav?.querySelector<HTMLElement>(".logo");
    if (!nav || !logo) {
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const keys = [...nav.querySelectorAll<HTMLAnchorElement>("a:not(.logo)")].map((link) => ({
      link,
      x: 0,
      v: 0,
    }));
    const cube = { x: 0, v: 0 };
    let held: Element | null = null;
    let last = 0;
    let raf = 0;

    const paint = (now: number) => {
      raf = 0;
      // Real time, so a slow machine takes about as long. The cap keeps it from jumping ahead after
      // the 3D has held up the page.
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      const steps = Math.ceil(dt * 120);
      const page = location.pathname.split("/")[1];
      const on = page ? PAGES.findIndex(({ href }) => href === `/${page}`) : 0;
      const small = innerWidth <= 820;
      let moving = false;

      // Critically damped: starts soft, lands once, never swings past the goal.
      const glide = (o: { x: number; v: number }, goal: number, speed: number) => {
        if (calm.matches) {
          o.x = goal;
          o.v = 0;
          return;
        }
        for (let n = 0; n < steps; n++) {
          o.v += (((goal - o.x) * speed * speed - o.v * 2 * speed) * dt) / steps;
          o.x += (o.v * dt) / steps;
        }
        if (Math.abs(goal - o.x) < 0.05 && Math.abs(o.v) < 0.5) {
          o.x = goal;
          o.v = 0;
        } else {
          moving = true;
        }
      };

      keys.forEach((key, i) => {
        let goal = 0;
        if (i === on) {
          const here = key.link.pathname === location.pathname;
          key.link.setAttribute("aria-current", here ? "page" : "true");
          goal = small ? 8 : 14;
        } else {
          key.link.removeAttribute("aria-current");
          if (key.link === held) {
            goal = small ? 6 : 10;
          }
        }
        glide(key, goal, 9);
        key.link.style.setProperty("--y", `${key.x.toFixed(2)}px`);
      });
      glide(cube, 90 * Math.max(0, on) + (held === logo ? 14 : 0), 7);
      logo.style.setProperty("--at", (cube.x / 90).toFixed(4));
      last = moving ? now : 0;
      if (moving) {
        wake();
      }
    };
    const wake = () => {
      raf ||= requestAnimationFrame(paint);
    };
    const hold = (link: Element | null) => {
      held = link;
      wake();
    };

    nav.addEventListener(
      "pointerover",
      (event) => {
        if (event.pointerType === "mouse") {
          hold((event.target as Element).closest("a"));
        }
      },
      { signal },
    );
    nav.addEventListener("pointerleave", () => hold(null), { signal });
    nav.addEventListener(
      "focusin",
      (event) => {
        const link = event.target as Element;
        if (link.matches(":focus-visible")) {
          hold(link);
        }
      },
      { signal },
    );
    nav.addEventListener(
      "focusout",
      (event) => {
        // A click also takes focus from the link clicked before; that must not let go of this one.
        if (event.target === held) {
          hold(null);
        }
      },
      { signal },
    );
    addEventListener("resize", wake, { signal });
    calm.addEventListener("change", wake, { signal });
    wakeRef.current = wake;
    wake();
    return () => {
      wakeRef.current = null;
      abort.abort();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className="bar" lang="en">
      <nav aria-label="Main" ref={ref}>
        <SectionLink className="logo" href="/#top" aria-label={PROFILE.name}>
          <span className="cube">
            {PAGES.map(({ label }, face) => (
              <span key={label} style={{ "--f": face } as CSSProperties}>
                <svg aria-hidden="true">
                  <use href="#jv" />
                </svg>
              </span>
            ))}
          </span>
        </SectionLink>
        {PAGES.map(({ label, href }) => (
          <SectionLink key={label} href={href}>
            <span className="box">
              <span className="front">{label}</span>
              <span className="under" />
            </span>
          </SectionLink>
        ))}
      </nav>
      <Suspense>
        <PageChange wake={wakeRef} />
      </Suspense>
    </header>
  );
}
