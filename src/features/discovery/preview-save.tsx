"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";

export function PreviewSave({ title, showLabel = false }: { title: string; showLabel?: boolean }) {
  const [saved, setSaved] = useState(false);
  return (
    <button
      className={showLabel ? "detail-save" : "workshop-save"}
      type="button"
      aria-label={showLabel ? "Save workshop (preview only)" : `Save ${title} (preview only)`}
      aria-pressed={saved}
      title="Preview only. Saves do not persist."
      onClick={() => setSaved((value) => !value)}
    >
      <Bookmark size={20} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
      {showLabel && "Save workshop"}
    </button>
  );
}
