import type { ReactNode } from "react";
import { AreaShell } from "@/components/layout/area-shell";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AreaShell area="auth">{children}</AreaShell>;
}
