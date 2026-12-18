import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { PublicFooter } from "@/components/layout/public-footer";
import { MemberHeader } from "@/features/member/member-header";
import "../(public)/public.css";
import "./member.css";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="member">
      <a href="#main-content" tabIndex={0} className="public-skip">Skip to content</a>
      <MemberHeader />
      <Container>
        <main id="main-content" tabIndex={-1}>{children}</main>
      </Container>
      <PublicFooter member />
    </div>
  );
}
