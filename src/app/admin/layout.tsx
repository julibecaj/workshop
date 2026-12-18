import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminPreview } from "@/features/admin/preview";
import { AdminNavigation } from "@/features/admin/navigation";
import "./admin.css";

export const metadata: Metadata = { title: "Admin preview", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminPreview>
      <a href="#main-content" tabIndex={0} className="admin-skip">Skip to content</a>
      <AdminNavigation />
      <main id="main-content" tabIndex={-1}>{children}</main>
    </AdminPreview>
  );
}
