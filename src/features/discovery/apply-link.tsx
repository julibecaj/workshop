"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

export function ApplyLink({ href }: { href: string }) {
  const inline = useRef<HTMLDivElement>(null);
  const [pastAction, setPastAction] = useState(false);

  useEffect(() => {
    const anchor = inline.current!;
    // Hash navigation can skip the entire panel without an intersection change.
    function syncPosition() {
      setPastAction(anchor.getBoundingClientRect().bottom <= 0);
    }
    syncPosition();
    window.addEventListener("scroll", syncPosition, { passive: true });
    window.addEventListener("resize", syncPosition);
    return () => {
      window.removeEventListener("scroll", syncPosition);
      window.removeEventListener("resize", syncPosition);
    };
  }, []);

  return (
    <div ref={inline} className="detail-apply">
      <div className={pastAction ? "detail-apply-floating" : undefined}>
        <a className="public-action" href={href} target="_blank" rel="noopener noreferrer" aria-describedby="apply-notice">
          Apply on organizer website <ArrowUpRight aria-hidden="true" size={20} />
        </a>
        <p id="apply-notice">Preview only. Opens an example address in a new tab. Registration is unavailable.</p>
      </div>
    </div>
  );
}
