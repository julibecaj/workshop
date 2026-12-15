import type { ReactNode } from "react";
import { AreaShell } from "@/components/layout/area-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AreaShell area="admin">{children}</AreaShell>;
}
