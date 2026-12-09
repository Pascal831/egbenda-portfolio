import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-sm text-accent">404 · signal not found</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">This page doesn&apos;t exist.</h1>
        <Link href="/" className="mt-6 inline-block rounded-full border border-line px-5 py-2.5 text-sm hover:border-accent">
          Back to home
        </Link>
      </div>
    </main>
  );
}
