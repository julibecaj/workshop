import Link from "next/link";
import { Container } from "./container";

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <Container className="public-footer-inner">
        <div>
          <p className="public-wordmark">WORKSHOP</p>
          <p className="public-footer-tagline">Discover. Learn. Create.</p>
        </div>
        <div className="public-footer-links">
          <nav aria-label="Footer">
            <Link href="/workshops">Explore</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <nav aria-label="Legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
