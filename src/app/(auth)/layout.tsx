import Link from "next/link";
import type { ReactNode } from "react";
import { PublicHeader } from "@/components/layout/public-header";
import "../(public)/public.css";
import "./auth-layout.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main-content" tabIndex={0} className="public-skip">Skip to content</a>
      <div className="auth-mobile-header">
        <PublicHeader />
      </div>
      <div className="auth-layout">
        <div className="auth-brand">
          <header className="hidden lg:block">
            <Link href="/" className="public-wordmark">WORKSHOP</Link>
          </header>
          <p className="auth-slogan public-display">Stay <span>curious.</span></p>
          <p className="auth-accent public-eyebrow">[ Make room for new ]</p>
          <p className="auth-introduction">
            Save your next idea. Discover your next skill.{" "}
            <span className="block">Keep a little space for the unexpected.</span>
          </p>
          <svg className="auth-checks" viewBox="0 0 9 2" aria-hidden="true">
            <path fill="currentColor" d="M0 0h1v1H0zM1 1h1v1H1zM2 0h1v1H2zM3 1h1v1H3zM4 0h1v1H4zM5 1h1v1H5zM6 0h1v1H6zM7 1h1v1H7zM8 0h1v1H8z" />
          </svg>
          <p className="auth-signoff public-eyebrow">Learn / Create / Explore</p>
        </div>
        <main className="auth-main" id="main-content" tabIndex={-1}>{children}</main>
      </div>
    </>
  );
}
