import type { ReactNode } from "react";
import Link from "next/link";
import { ThemeSwitcher } from "@/components/ui/theme-switcher";
import { Container } from "./container";

type Area = "public" | "auth" | "account" | "admin";

const notices = {
  account: "Account preview. Sign-in and private data are not connected.",
  admin: "Administration preview. Access controls and private data are not connected.",
};

export function AreaShell({ area, children }: { area: Area; children: ReactNode }) {
  const notice = area === "account" || area === "admin" ? notices[area] : null;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-10 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:text-link"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-surface">
        <Container className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <Link href="/" className="font-bold">WORKSHOP</Link>
          <ThemeSwitcher />
        </Container>
      </header>
      <Container>
        <main id="main-content" tabIndex={-1} className="page-grid py-12">
          <div className={area === "auth" ? "col-span-full md:col-span-4 lg:col-span-6" : "col-span-full"}>
            {children}
            {notice && <p className="mt-4 text-body-sm text-muted-foreground">{notice}</p>}
          </div>
        </main>
      </Container>
    </>
  );
}
