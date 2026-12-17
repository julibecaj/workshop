import type { Metadata } from "next";
import { WorkshopEditor } from "@/features/admin/editor";

export const metadata: Metadata = { title: "Edit workshop" };

export default async function EditWorkshopPage({ params, searchParams }: PageProps<"/admin/workshops/[id]/edit">) {
  const { id } = await params;
  return <WorkshopEditor key={id} id={id} simulateError={(await searchParams).preview === "error"} />;
}
