import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-10 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with Next.js.
        </p>
        <a href="#top" className="font-mono text-xs hover:text-fg">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
