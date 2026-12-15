import Link from "next/link";
import { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { btn } from "@/lib/ui-classes";

export const metadata: Metadata = {
  title: "Not Found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader narrow />

      <main className="mx-auto flex w-full max-w-player flex-1 flex-col items-center justify-center gap-6 px-4 pb-24 text-center sm:px-6">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-muted">
          404
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink text-balance sm:text-4xl">
          Nothing here
        </h1>
        <Link href="/" className={btn("solid")}>
          All clips
        </Link>
      </main>
    </div>
  );
}
