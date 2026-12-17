"use client";

import { useCallback, useId, useState } from "react";
import type { Media } from "./model";

const limits = {
  logo: { mb: 2, edge: 512, count: 1 },
  poster: { mb: 5, edge: 2400, count: 1 },
  gallery: { mb: 5, edge: 1920, count: 5 },
};

async function checkFile(file: File, limit: { mb: number; edge: number }) {
  if (file.size > limit.mb * 1024 * 1024) return false;
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const has = (signature: number[], offset = 0) => signature.every((b, i) => bytes[i + offset] === b);
  if (!(file.type === "image/jpeg" && has([255, 216, 255]) ||
    file.type === "image/png" && has([137, 80, 78, 71, 13, 10, 26, 10]) ||
    file.type === "image/webp" && has([82, 73, 70, 70]) && has([87, 69, 66, 80], 8))) return false;
  const image = await createImageBitmap(file);
  const valid = image.width > 0 && image.height > 0 && Math.max(image.width, image.height) <= limit.edge;
  image.close();
  return valid;
}

export function LocalImage({ media }: { media: Media }) {
  // The local file never passes through an image service or the network.
  const attach = useCallback((node: HTMLImageElement | null) => {
    if (!node) return;
    const url = URL.createObjectURL(media.file);
    node.src = url;
    return () => URL.revokeObjectURL(url);
  }, [media.file]);
  return (
    <picture className="admin-image">
      <img alt={media.alt || "Local preview"} ref={attach} />
    </picture>
  );
}

type PickerProps = { kind: keyof typeof limits; value: Media[]; onChange: (next: Media[]) => void };

export function ImagePicker({ kind, value, onChange }: PickerProps) {
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const hint = useId();
  const limit = limits[kind];
  const gallery = kind === "gallery";
  const label = gallery ? "Add gallery images" : "Add " + kind;
  async function select(files: File[]) {
    setError("");
    if (files.length + value.length > limit.count) {
      setError("Select up to " + limit.count + " images in total.");
      return;
    }
    setChecking(true);
    const chosen: Media[] = [];
    for (const file of files) {
      if (!await checkFile(file, limit).catch(() => false)) {
        setError("Invalid image. Check its format, size and dimensions.");
        setChecking(false);
        return;
      }
      chosen.push({ file, alt: "" });
    }
    setChecking(false);
    onChange([...value, ...chosen]);
  }
  function move(index: number, delta: number) {
    const next = [...value];
    next.splice(index + delta, 0, ...next.splice(index, 1));
    onChange(next);
  }
  return (
    <fieldset className="admin-picker" aria-busy={checking} disabled={checking}>
      <legend className="sr-only">{kind} images</legend>
      {value.length < limit.count && <label className="admin-file">{label}
        <input type="file" multiple={gallery} aria-describedby={hint} aria-label={label}
          accept="image/png,image/jpeg,image/webp" onChange={e => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) void select(files);
          }} />
      </label>}
      <p id={hint}>JPEG, PNG or WebP · Up to {limit.mb} MB and {limit.edge} px per image{gallery && " · Five images maximum"}. Local preview only.</p>
      {checking && <p role="status">Checking images…</p>}
      {error && <p role="alert">{error}</p>}
      {value.map((media, i) => (
        <div className="admin-media" key={i}>
          <LocalImage media={media} />
          <div>
            <label>{gallery ? "Image " + (i + 1) : kind === "poster" ? "Poster" : "Logo"} alternative text
              <input value={media.alt} maxLength={240} onChange={e =>
                onChange(value.map((m, j) => i === j ? { ...m, alt: e.target.value } : m))} />
            </label>
            <div className="flex flex-wrap gap-x-4">
              {gallery && (["up", "down"] as const).map((dir, n) =>
                <button type="button" key={dir} className="admin-link" disabled={n ? i === value.length - 1 : !i}
                  aria-label={`Move image ${i + 1} ${dir}`} onClick={() => move(i, n ? 1 : -1)}>Move {dir}</button>)}
              <button type="button" className="admin-link" onClick={() => {
                setError("");
                onChange(value.filter((_, j) => j !== i));
              }}>Remove {gallery ? "gallery image " + (i + 1) : kind}</button>
            </div>
          </div>
        </div>
      ))}
    </fieldset>
  );
}
