import type { StaticImageData } from "next/image";
import enfyxHome from "./screens/enfyx-home.webp";
import enfyxImpact from "./screens/enfyx-impact.webp";
import enfyxScan from "./screens/enfyx-scan.webp";
import go2fixHome from "./screens/go2fix-home.webp";
import go2fixIdeas from "./screens/go2fix-ideas.webp";
import go2fixPlaces from "./screens/go2fix-places.webp";
import grinifyxActivity from "./screens/grinifyx-activity.webp";
import grinifyxFood from "./screens/grinifyx-food.webp";
import grinifyxHome from "./screens/grinifyx-home.webp";
import himasiHome from "./screens/himasi-home.webp";
import himasiNews from "./screens/himasi-news.webp";

/**
 * Real screens of each project by slug, taken from the Figma files and from himasi.web.id.
 * The first one stands in front in the 3D model, unless it is wide: then the second one does.
 */
export const SCREENS: Record<string, readonly StaticImageData[]> = {
  grinifyx: [grinifyxHome, grinifyxActivity, grinifyxFood],
  enfyx: [enfyxHome, enfyxImpact, enfyxScan],
  go2fix: [go2fixHome, go2fixPlaces, go2fixIdeas],
  himasi: [himasiHome, himasiNews],
};
