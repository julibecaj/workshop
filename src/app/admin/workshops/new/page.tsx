import type { Metadata } from "next";
import { WorkshopEditor } from "@/features/admin/editor";

export const metadata: Metadata = { title: "New workshop" };

export default async function CreateWorkshopPage({ searchParams }: PageProps<"/admin/workshops/new">) {
  return <WorkshopEditor simulateError={(await searchParams).preview === "error"} />;
}
