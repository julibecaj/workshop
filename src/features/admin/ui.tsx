"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect, useId, useRef, useState, type ReactNode } from "react";

export function Heading({ title, section = title, action, intro = "Keep discovery useful, accurate and up to date." }: {
  title: string; section?: string; action?: ReactNode; intro?: string;
}) {
  return (
    <header className="admin-heading">
      <nav aria-label="Breadcrumb" className="admin-pixel">
        <Link href="/admin">Workspace</Link> / {section === "Workshops" && title !== section
          ? <Link href="/admin/workshops">{section}</Link> : section}
      </nav>
      <h1 className="admin-display">{title}</h1>
      <p>{intro}</p>
      {action}
    </header>
  );
}

export function Badge({ children }: { children: string }) {
  return <span className="admin-badge" data-status={children}>{children}</span>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className="admin-modal" aria-labelledby={id}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <h2 className="admin-display" id={id}>{title}</h2>
      {children}
    </dialog>
  );
}

type ResultProps = { empty: boolean; children: ReactNode };

export function Results(props: ResultProps) {
  return (
    <Suspense fallback={<p role="status">Loading preview…</p>}>
      <ResultContent {...props} />
    </Suspense>
  );
}

function ResultContent({ empty, children }: ResultProps) {
  const [retry, setRetry] = useState(false);
  const state = useSearchParams().get("preview");
  if (!retry && state === "error") return (
    <div className="admin-panel">
      <p role="alert">The preview couldn’t load these records.</p>
      <button className="admin-link" onClick={() => setRetry(true)}>Try again</button>
    </div>
  );
  if (empty) return <p role="status" className="admin-panel">No matching records. Try a different search or filter.</p>;
  return children;
}
