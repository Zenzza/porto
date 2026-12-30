"use client";

import { useLayoutEffect, useRef } from "react";
import { keepScene } from "@/components/keep";

const show = keepScene((slug: string) =>
  import("./caseScene").then(({ buildCase }) => buildCase(slug)),
);

/** 3D view of one project on its strip, on the case study pages. */
export function CaseStage({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => show(ref.current, slug), [slug]);

  return <div className="case-stage" ref={ref} role="img" aria-label={`Tampilan layar ${title}`} />;
}
