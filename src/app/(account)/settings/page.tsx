import type { Metadata } from "next";
import { MemberHeading } from "@/features/member/member-heading";
import { Settings } from "@/features/member/settings";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const { preview } = await searchParams;
  return (
    <>
      <MemberHeading
        title="Make it yours."
        intro="Your details, interests and preferences."
        mobileIntro="Your details and preferences."
      />
      <Settings simulateError={preview === "error"} />
    </>
  );
}
