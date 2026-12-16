"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "./container";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";

const navigation = [
  { href: "/workshops", label: "Explore" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const mobileNavigation = [navigation[0], { href: "/saved", label: "Saved workshops" }, ...navigation.slice(1)];

export function NavigationLinks({ path, onNavigate, mobile = false }: { path: string; onNavigate?: () => void; mobile?: boolean }) {
  return (mobile ? mobileNavigation : navigation).map(({ href, label }) => (
    <Link key={href} href={href} onNavigate={onNavigate}
      aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>
      {label}
    </Link>
  ));
}

export function PublicHeader() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const menuId = useId();
  const menuTitle = useId();
  const closeMenu = () => menu.current?.close();

  return (
    <header className="bg-surface">
      <Container className="public-header">
        <Link href="/" className="public-wordmark" aria-current={path === "/" ? "page" : undefined}>WORKSHOP</Link>
        <nav className="public-desktop-nav" aria-label="Primary"><NavigationLinks path={path} /></nav>
        <div className="public-desktop-nav public-desktop-account">
          <Link href="/login">Log in</Link>
          <Link href="/register" className="public-action">Sign up</Link>
          <ThemeSwitcher />
        </div>
        <button type="button" className="public-menu-button" aria-haspopup="dialog" aria-controls={menuId} onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </Container>
      <dialog className="public-menu" ref={menu} id={menuId} aria-labelledby={menuTitle}>
        <div className="public-menu-top">
          <Link href="/" className="public-wordmark" onClick={closeMenu}>WORKSHOP</Link>
          <button type="button" onClick={closeMenu}>Close</button>
        </div>
        <p id={menuTitle} className="public-eyebrow text-blueprint-lime">[ Find your next thing ]</p>
        <nav aria-label="Mobile primary" className="public-mobile-links">
          <NavigationLinks path={path} onNavigate={closeMenu} mobile />
        </nav>
        <nav aria-label="Account" className="public-mobile-account">
          <Link href="/register" className="public-action public-action-lime" onClick={closeMenu}>Create an account</Link>
          <Link href="/login" onClick={closeMenu}>Log in</Link>
        </nav>
        <div className="public-menu-settings">
          <ThemeSwitcher />
          <nav aria-label="Mobile legal">
            <Link href="/privacy" onClick={closeMenu}>Privacy</Link>
            <Link href="/terms" onClick={closeMenu}>Terms</Link>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
