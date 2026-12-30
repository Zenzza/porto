import Head from "next/head";
import { BrokenAddress } from "@/components/ErrorPictures";
import { ErrorScreen } from "@/components/ErrorScreen";
import { Roll } from "@/components/Roll";
import { PROFILE } from "@/data/portfolio";

/** For an address the server cannot read, such as one cut off inside a %E2%80%99. */
export default function BadAddress() {
  return (
    <>
      <Head>
        <title>{`Alamat ini rusak | ${PROFILE.name}`}</title>
      </Head>
      <ErrorScreen
        title="Alamat ini rusak"
        text="Sebagian tautannya hilang atau berubah di tengah jalan."
        picture={<BrokenAddress />}
      >
        {/* Pages in app/ are out of reach of the router here, so these are full page loads. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="roll btn" href="/">
          <Roll>Go to the home page</Roll>
        </a>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="link roll" href="/work">
          <Roll>See Projects</Roll>
        </a>
      </ErrorScreen>
    </>
  );
}
