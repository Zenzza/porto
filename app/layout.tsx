import type { Metadata } from "next";
import { CursorRing } from "@/components/CursorRing";
import { ScrollBar } from "@/components/ScrollBar";
import { SectionLink } from "@/components/SectionLink";
import { SiteHeader } from "@/components/SiteHeader";
import { PROFILE } from "@/data/portfolio";
import { SITE_URL } from "@/data/site";
import { schibstedGrotesk } from "./font";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${PROFILE.name} | ${PROFILE.role}`,
  description: PROFILE.intro,
  // Each page's own title and description fill in the rest.
  openGraph: { type: "website" },
};

// Before first paint, so browsers without WebGL never see the taller 3D layout, and the others see
// the loading screen first. The timeout opens the page when the scripts fail or take too long.
const FIRST_PAINT_SCRIPT = `{
const c = document.documentElement.classList;
if (!document.createElement("canvas").getContext("webgl2")) c.add("no-gl");
else if (location.pathname === "/" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
c.add("loading");
setTimeout(() => c.remove("loading"), 8000);
}
}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" suppressHydrationWarning className={schibstedGrotesk.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: FIRST_PAINT_SCRIPT }} />
      </head>
      <body tabIndex={-1}>
        <SectionLink className="skip" href="#main-content" lang="en">
          Skip to content
        </SectionLink>
        {/* Logo, drawn once and reused with <use href="#jv" /> */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <symbol id="jv" viewBox="0 0 458.3 225.8">
            <path
              d="M36.3 19.5C75.6 11.9 111.3 5.5 151.3 2.2L283.8 0C272.1 14.9 260 29.5 248.5 44.6C231.5 67 214.9 89.7 198.2 112.3C179 138.3 158.4 171.2 133.8 191.8C114.3 208.2 88.7 217.7 63.3 218.5C-36.7 221.6 -6.2 109.2 75.3 105.6C82.1 105.3 87 106.4 93.3 107.3C86.4 108.2 80 108.5 73 111.1C46.6 121 21.8 159.1 53.7 175C71.8 184 94 176.6 108.9 164.9C116 159.4 121.9 152.5 127.3 145.3C140 128.5 150.9 110 162.3 92.3C177.2 69.1 192.5 46 207.3 22.7zM285.2 8.9L229.4 105L241.2 225.8L458.3 0.8L398.4 2.4L275.7 145.3z"
              fill="currentColor"
            />
          </symbol>
        </svg>
        <SiteHeader />
        {children}
        <ScrollBar />
        <CursorRing />
      </body>
    </html>
  );
}
