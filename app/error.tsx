"use client";

import Link from "next/link";
import { useLayoutEffect } from "react";
import { BrokenPage } from "@/components/ErrorPictures";
import { ErrorScreen } from "@/components/ErrorScreen";
import { Roll } from "@/components/Roll";
import { SiteFooter } from "@/components/SiteFooter";

/** Takes the place of a page that fails. The navbar stays, it is part of the layout. */
export default function PageError({ retry }: { retry: () => void }) {
  useLayoutEffect(() => {
    // When the home page fails while it loads, nothing else takes the loading screen away.
    document.documentElement.classList.remove("loading", "sorting");
  }, []);

  return (
    <>
      <ErrorScreen
        title="Halaman ini bermasalah"
        text="Kesalahannya ada di situs ini, bukan pada tindakan Anda. Coba lagi, atau buka halaman lain."
        picture={<BrokenPage />}
      >
        <button className="roll btn" type="button" onClick={retry}>
          <Roll>Try again</Roll>
        </button>
        <Link className="link roll" href="/">
          <Roll>Go to the home page</Roll>
        </Link>
      </ErrorScreen>
      <SiteFooter />
    </>
  );
}
