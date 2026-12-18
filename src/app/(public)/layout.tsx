import type { ReactNode } from "react";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import "./public.css";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main-content" tabIndex={0} className="public-skip">Skip to content</a>
      <PublicHeader />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <PublicFooter />
    </>
  );
}
