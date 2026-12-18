import { LocalImage } from "@/components/ui/local-image";
import type { MemberProfile } from "./member-preview";

export function Avatar({ profile }: { profile: MemberProfile }) {
  const { avatar, name } = profile;

  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("");
  return (
    <span className="member-avatar" aria-hidden="true">
      {avatar ? <LocalImage file={avatar} alt="" /> : initials}
    </span>
  );
}
