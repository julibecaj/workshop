import type { Metadata } from "next";
import { Organizers } from "@/features/admin/organizers";

export const metadata: Metadata = { title: "Organizers" };

export default function AdminOrganizersPage() {
  return <Organizers />;
}
