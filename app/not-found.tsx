import type { Metadata } from "next";
import Link from "next/link";
import { SiteMap } from "@/components/ErrorPictures";
import { ErrorScreen } from "@/components/ErrorScreen";
import { Roll } from "@/components/Roll";
import { SiteFooter } from "@/components/SiteFooter";
import { PROFILE } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `Halaman tidak ditemukan | ${PROFILE.name}`,
};

export default function NotFound() {
  return (
    <>
      <ErrorScreen
        title="Halaman ini tidak ada"
        text="Tautannya mungkin sudah lama, atau ada salah ketik di alamatnya. Semua halaman yang ada bisa Anda buka dari peta situs ini."
        picture={<SiteMap />}
      >
        <Link className="roll btn" href="/">
          <Roll>Go to the home page</Roll>
        </Link>
        <Link className="link roll" href="/work">
          <Roll>See Projects</Roll>
        </Link>
      </ErrorScreen>
      <SiteFooter />
    </>
  );
}
