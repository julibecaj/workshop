import { WorkshopList } from "@/features/admin/workshop-list";

export default async function AdminWorkshopsPage({ searchParams }: PageProps<"/admin/workshops">) {
  const { status } = await searchParams;
  const drafts = status === "Draft";
  return <WorkshopList key={String(drafts)} drafts={drafts} />;
}
