import Head from "next/head";
import { SiteError } from "@/components/SiteError";
import { PROFILE } from "@/data/portfolio";

/** The server itself failed. */
export default function ServerError() {
  return (
    <>
      <Head>
        <title>{`Situs ini gagal dimuat | ${PROFILE.name}`}</title>
      </Head>
      <SiteError />
    </>
  );
}
