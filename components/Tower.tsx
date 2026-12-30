"use client";

import { useLayoutEffect, useRef } from "react";
import { keepScene } from "@/components/keep";

const show = keepScene(() => import("./towerScene").then(({ buildTower }) => buildTower()));

/** Pinned 3D view behind the projects on the Work page. */
export function Tower() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => show(ref.current), []);

  return <div className="tower" ref={ref} aria-hidden="true" />;
}
