import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <>
      <Navbar solid />
      <main className="flex min-h-svh flex-col items-center justify-center bg-plum-950 px-5 text-center">
        <p className="ty-overline mb-4 text-gold-300">Off the charts</p>
        <h1 className="font-display text-5xl font-medium tracking-tight text-ivory-50">
          This page has set sail
        </h1>
        <p className="mt-4 max-w-sm text-plum-200">
          The page you&apos;re looking for isn&apos;t at this anchorage.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center rounded-full bg-gold-500 px-7 py-3 font-sans text-[0.8125rem] font-medium tracking-[0.16em] text-plum-900 uppercase transition-colors duration-200 hover:bg-gold-400"
        >
          Back to home
        </Link>
      </main>
    </>
  );
}
