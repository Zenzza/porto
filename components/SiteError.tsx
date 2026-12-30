"use client";

import { BrokenSite } from "@/components/ErrorPictures";
import { ErrorScreen } from "@/components/ErrorScreen";
import { Roll } from "@/components/Roll";
import { PROFILE } from "@/data/portfolio";

/** For when nothing of the site is there. Without navbar and footer: one of those may be what failed. */
export function SiteError() {
  return (
    <ErrorScreen
      title="Situs ini gagal dimuat"
      text={
        <>
          Kesalahannya ada di situs ini, bukan pada tindakan Anda. Jika masih gagal, tulis ke{" "}
          <a className="link" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
          </a>
          .
        </>
      }
      picture={<BrokenSite />}
    >
      <button className="roll btn" type="button" onClick={() => location.reload()}>
        <Roll>Try again</Roll>
      </button>
      {/* A full page load: what the router still holds may be what failed. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="link roll" href="/">
        <Roll>Go to the home page</Roll>
      </a>
    </ErrorScreen>
  );
}
