"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type SavedPreview = { slugs: readonly string[]; toggle: (slug: string) => void };
const SavedContext = createContext<SavedPreview | null>(null);

export function useSaved() {
  const preview = useContext(SavedContext);
  if (!preview) throw new Error("Missing saved preview provider");
  return preview;
}

// The order matches the fictional member's shortlist, newest bookmark first.
const sampleSlugs = ["creative-coding-lab", "print-and-experiment", "visual-storytelling"];

export function SavedPreviewProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState(sampleSlugs);
  function toggle(slug: string) {
    setSlugs(current => current.includes(slug)
      ? current.filter(item => item !== slug)
      : [slug, ...current]);
  }
  return <SavedContext value={{ slugs, toggle }}>{children}</SavedContext>;
}
