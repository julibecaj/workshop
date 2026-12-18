"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMobileDialog } from "@/components/ui/use-mobile-dialog";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { useAdmin } from "./preview";

const links = [
  ["Overview", "/admin"], ["Workshops", "/admin/workshops"], ["Organizers", "/admin/organizers"],
  ["Users", "/admin/users"], ["Messages", "/admin/messages"], ["Reports", "/admin/reports"], ["MFA", "/admin/mfa"],
];

function Sidebar({ close }: { close?: () => void }) {
  const path = usePathname();
  const { users } = useAdmin();
  return (
    <>
      <div className="admin-brand">
        <Link href="/admin" onNavigate={close}>WORKSHOP</Link>
        {close && <button onClick={close}>Close</button>}
      </div>
      <p className="admin-pixel">[ Admin ]</p>
      <nav aria-label="Administration">
        {links.map(([label, href]) => (
          <Link key={href} href={href} onNavigate={close}
            aria-current={path === href ? "page" : href !== "/admin" && path.startsWith(href + "/") ? "location" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="admin-identity">
        <p>{users.find(user => user.role === "Admin")?.name} · Sample admin</p>
        <ThemeSwitcher />
        <Link href="/" onNavigate={close}>Back to platform</Link>
        <p>Development preview · No access controls</p>
      </div>
    </>
  );
}

export function AdminNavigation() {
  const menu = useMobileDialog();
  const path = usePathname();
  return (
    <>
      <aside className="admin-rail"><Sidebar /></aside>
      <header className="admin-mobile">
        <Link href="/admin">WORKSHOP</Link>
        <button aria-haspopup="dialog" aria-controls="admin-menu" onClick={() => menu.current?.showModal()}>Menu</button>
      </header>
      <p className="admin-warning">Development preview · No access controls · Use sample data only</p>
      <dialog key={path} className="admin-menu" id="admin-menu" ref={menu} aria-label="Admin menu">
        <div className="admin-rail"><Sidebar close={() => menu.current?.close()} /></div>
      </dialog>
    </>
  );
}
