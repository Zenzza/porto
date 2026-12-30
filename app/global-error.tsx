"use client";

import { SiteError } from "@/components/SiteError";
import { PROFILE } from "@/data/portfolio";
import { schibstedGrotesk } from "./font";
import "./globals.css";

/** Replaces the whole document when the layout fails in the browser. */
export default function GlobalError() {
  return (
    <html lang="id" className={schibstedGrotesk.variable}>
      <body>
        <title>{`Situs ini gagal dimuat | ${PROFILE.name}`}</title>
        <SiteError />
      </body>
    </html>
  );
}
