import type { Metadata } from "next";
import { Saved } from "@/features/member/saved";

export const metadata: Metadata = { title: "Saved workshops" };

export default function SavedPage() {
  return <Saved />;
}
