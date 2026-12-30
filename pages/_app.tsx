import type { AppProps } from "next/app";
import Head from "next/head";
import { schibstedGrotesk } from "@/app/font";
import "@/app/globals.css";

/**
 * This folder holds only the pages the server sends when it cannot answer from app/. Next has no
 * place for those in app/ and sends plain pages of its own without these.
 */
export default function ErrorPages({ Component, pageProps }: AppProps) {
  return (
    <div lang="id">
      <Head>
        <style>{`:root { --font-schibsted: ${schibstedGrotesk.style.fontFamily}; }`}</style>
      </Head>
      <Component {...pageProps} />
    </div>
  );
}
