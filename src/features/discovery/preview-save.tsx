"use client";

import { useSaved } from "./saved-preview";
import { Bookmark } from "lucide-react";

export function PreviewSave({ slug, title, showLabel = false }: { slug: string; title: string; showLabel?: boolean }) {
  const { slugs, toggle } = useSaved();
  const saved = slugs.includes(slug);
  return (
    <button
      className={showLabel ? "detail-save" : "workshop-save"}
      type="button"
      aria-label={showLabel ? "Save workshop (preview only)" : `Save ${title} (preview only)`}
      aria-pressed={saved}
      title="Preview only. Saves do not persist."
      onClick={() => toggle(slug)}
    >
      <Bookmark size={20} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
      {showLabel && "Save workshop"}
    </button>
  );
}
