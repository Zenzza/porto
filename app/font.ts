import { Schibsted_Grotesk } from "next/font/google";

/** Apart from the layout, because global-error.tsx replaces the layout and needs it too. */
export const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
  display: "swap",
});
