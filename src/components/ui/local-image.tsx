"use client";

import { useCallback } from "react";

// Preview checks only. A future upload service must validate the file independently.
export async function validImage(file: File, maxMB: number, maxEdge: number) {
  if (!file.size || file.size > maxMB * 1024 * 1024) return false;
  try {
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const has = (signature: number[], offset = 0) => signature.every((b, i) => bytes[i + offset] === b);
    if (!(file.type === "image/jpeg" && has([255, 216, 255]) ||
      file.type === "image/png" && has([137, 80, 78, 71, 13, 10, 26, 10]) ||
      file.type === "image/webp" && has([82, 73, 70, 70]) && has([87, 69, 66, 80], 8))) return false;
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    bitmap.close();
    return width > 0 && height > 0 && Math.max(width, height) <= maxEdge;
  } catch {
    return false;
  }
}

export function LocalImage({ file, alt, className }: { file: File; alt: string; className?: string }) {
  const attach = useCallback((node: HTMLImageElement | null) => {
    if (!node) return;
    const url = URL.createObjectURL(file);
    node.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <picture className={className}><img alt={alt} ref={attach} /></picture>;
}
