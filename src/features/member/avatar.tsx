import Image from "next/image";
import { useEffect, useRef } from "react";
import type { MemberProfile } from "./member-preview";

export function Avatar({ profile }: { profile: MemberProfile }) {
  const { avatar, name } = profile;
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!avatar || !image.current) return;
    const url = URL.createObjectURL(avatar);
    image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [avatar]);

  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("");
  return (
    <span className="member-avatar" aria-hidden="true">
      {avatar ? <Image unoptimized ref={image} src="/brand/home-mark-mobile.svg" alt="" width={88} height={88} /> : initials}
    </span>
  );
}
