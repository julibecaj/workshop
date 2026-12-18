"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { LocalImage, validImage } from "@/components/ui/local-image";
import type { Media } from "./model";

const limits = {
  logo: { mb: 2, edge: 512, count: 1 },
  poster: { mb: 5, edge: 2400, count: 1 },
  gallery: { mb: 5, edge: 1920, count: 5 },
};

export function PreviewImage({ media }: { media: Media }) {
  return <LocalImage file={media.file} alt={media.alt || "Local preview"} className="admin-image" />;
}

type PickerProps = { kind: keyof typeof limits; value: Media[]; onChange: (next: Media[]) => void };

export function ImagePicker({ kind, value, onChange }: PickerProps) {
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const sequence = useRef(0);
  useLayoutEffect(() => () => { sequence.current++; }, []);
  const hint = useId();
  const limit = limits[kind];
  const gallery = kind === "gallery";
  const label = gallery ? "Add gallery images" : "Add " + kind;
  async function select(files: File[]) {
    const request = ++sequence.current;
    setError("");
    if (files.length + value.length > limit.count) {
      setChecking(false);
      setError("Select up to " + limit.count + " images in total.");
      return;
    }
    setChecking(true);
    const chosen: Media[] = [];
    for (const file of files) {
      const valid = await validImage(file, limit.mb, limit.edge);
      if (sequence.current !== request) return;
      if (!valid) {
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
        <input type="file" multiple={gallery} aria-describedby={error ? hint + " " + hint + "-error" : hint}
          aria-invalid={!!error} aria-label={label}
          accept="image/png,image/jpeg,image/webp" onChange={e => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) void select(files);
          }} />
      </label>}
      <p id={hint}>JPEG, PNG or WebP · Up to {limit.mb} MB and {limit.edge} px per image{gallery && " · Five images maximum"}. Local preview only.</p>
      {checking && <p role="status">Checking images…</p>}
      {error && <>
        <p id={hint + "-error"} role="alert">{error}</p>
        <button type="button" className="admin-link" onClick={event => {
          event.currentTarget.closest("fieldset")?.querySelector("input")?.focus();
          setError("");
        }}>Discard invalid selection</button>
      </>}
      {value.map((media, i) => (
        <div className="admin-media" key={i}>
          <PreviewImage media={media} />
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
