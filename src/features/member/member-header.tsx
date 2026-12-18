"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Container } from "@/components/layout/container";
import { NavigationLinks } from "@/components/layout/public-header";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { openDialog } from "@/components/ui/dialog";
import { Avatar } from "./avatar";
import { useMember } from "./member-preview";

const pages = [
  ["/profile", "Profile"], ["/saved", "Saved"], ["/settings", "Settings"],
];

export function MemberHeader() {
  const path = usePathname();
  const { profile, logout } = useMember();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  return (
    <>
      <header className="bg-surface">
        <Container className="public-header">
          <Link className="public-wordmark" href="/">WORKSHOP</Link>
          <nav className="public-desktop-nav" aria-label="Primary"><NavigationLinks path={path} /></nav>
          <div className="flex items-center justify-self-end gap-8 xl:gap-16">
            <Link href="/saved" className="hidden text-lg text-link hover:underline lg:block">Saved</Link>
            <button className="member-menu-trigger" aria-haspopup="dialog" aria-controls="member-menu"
              onClick={event => openDialog(event.currentTarget, menu.current)}>
              <span className="lg:hidden">Menu</span>
              <span className="hidden lg:inline">My account</span>
              <Avatar profile={profile} />
            </button>
          </div>
        </Container>
        <dialog key={path} ref={menu} id="member-menu" className="member-menu" aria-labelledby="member-menu-title">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-bold" id="member-menu-title">My account</h2>
            <button onClick={close}>Close</button>
          </div>
          <div className="my-5 flex items-center gap-4"><Avatar profile={profile} />{profile.name}</div>
          <nav aria-label="Account">
            {pages.map(([url, label]) => (
              <Link key={url} href={url} onClick={close} aria-current={path === url ? "page" : undefined}>{label}</Link>
            ))}
            <NavigationLinks path={path} onNavigate={close} />
          </nav>
          <div className="my-5"><ThemeSwitcher /></div>
          <button onClick={() => { close(); logout(); }}>Log out</button>
        </dialog>
      </header>
      <Container className="member-strip">
        <nav aria-label="Member">
          {pages.map(([url, label]) => (
            <Link key={url} href={url} aria-current={path === url ? "page" : undefined}>
              {label}{url === "/saved" && <span className="hidden md:inline"> workshops</span>}
            </Link>
          ))}
        </nav>
        <p>Member preview · Use sample details only</p>
      </Container>
      <nav className="member-bottom" aria-label="Quick links">
        {[["/", "Home"], ["/workshops", "Explore"], pages[1], pages[0]].map(([url, label]) =>
          <Link key={url} href={url} aria-current={path === url ? "page" : undefined}>{label}</Link>)}
      </nav>
    </>
  );
}
