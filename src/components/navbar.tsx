"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/content/profile";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { Close, Menu } from "./icons";

export const navItems = [
  { id: "work", label: "Work", href: "/work" },
  { id: "about", label: "About", href: "/#about" },
  { id: "experience", label: "Experience", href: "/#experience" },
  { id: "credentials", label: "Credentials", href: "/#credentials" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [active, setActive] = useState<string>(pathname.startsWith("/work") ? "work" : "");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // On the home page, highlight the section currently in view.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!onHome) return () => window.removeEventListener("scroll", onScroll);

    const sections = navItems
      .map((n) => document.getElementById(n.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    const onTop = () => window.scrollY < window.innerHeight * 0.5 && setActive("");
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onTop);
    };
  }, [onHome]);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300",
        scrolled || open ? "border-b border-line bg-bg/85 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="group flex items-center gap-1 font-display text-xl tracking-tight">
          {profile.name}
          <span className="size-1.5 translate-y-1.5 rounded-full bg-accent" aria-hidden />
          <span className="sr-only"> (home)</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-current={active === item.id ? (item.id === "work" ? "page" : "true") : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm transition-colors",
                  active === item.id ? "bg-accent-soft text-fg" : "text-muted hover:text-fg",
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
          <li className="ml-2">
            <a
              href={profile.resume.href}
              className="rounded-full border border-line px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
            >
              Résumé
            </a>
          </li>
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full border border-line md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <Close /> : <Menu />}
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-menu" className="px-5 pb-2 md:hidden">
          {[...navItems, { id: "resume", label: "Résumé (PDF)", href: profile.resume.href }].map((item) => (
            <li key={item.id} className="border-t border-line first:border-t-0">
              <a href={item.href} onClick={() => setOpen(false)} className="block py-4 text-lg text-muted hover:text-fg">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
