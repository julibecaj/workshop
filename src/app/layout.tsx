import type { Metadata } from "next";
import { brandFontClassName as cabinet } from "@/assets/fonts/brand-fonts.local";
import { brandFontClassName as offbit } from "@/assets/fonts/offbit.local";
import { brandFontClassName as thunder } from "@/assets/fonts/thunder.local";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AdminMemory } from "@/features/admin/drafts";
import { SavedPreviewProvider } from "@/features/discovery/saved-preview";
import { MemberPreviewProvider } from "@/features/member/member-preview";
import "./globals.css";

const brandFontClassName = [cabinet, thunder, offbit].filter(Boolean).join(" ");

export const metadata: Metadata = {
  title: {
    default: "WORKSHOP",
    template: "%s | WORKSHOP",
  },
  description: "Discover workshops, learn new skills and explore opportunities.",
  icons: { icon: { url: "/brand/home-mark-mobile.svg", type: "image/svg+xml" } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={brandFontClassName || undefined} data-thunder={thunder ? "" : undefined}>
        <ThemeProvider>
          <SavedPreviewProvider>
            <MemberPreviewProvider>
              <AdminMemory>{children}</AdminMemory>
            </MemberPreviewProvider>
          </SavedPreviewProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
