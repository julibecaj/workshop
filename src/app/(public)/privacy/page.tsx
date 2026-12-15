import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      category="Privacy"
      title="Privacy policy"
      sections={[
        {
          id: "overview",
          title: "Overview",
          text: "This draft describes how the WORKSHOP preview handles information. The final policy will explain what information we collect, why we need it and what choices you have.",
        },
        {
          id: "information-we-collect",
          title: "Information we collect",
          text: "Account details, saved workshops and submitted messages are planned features. In this preview, bookmarks are temporary and the contact form checks your entries in your browser.",
        },
        {
          id: "how-information-is-used",
          title: "How information is used",
          text: "Your browser stores your theme preference locally to remember it between visits. The final policy will describe data processing, storage, retention periods and any cookies used.",
        },
        {
          id: "your-choices",
          title: "Your choices and rights",
          shortTitle: "Your choices",
          text: "You can change the theme or clear site data in your browser. The final policy will explain account settings, deletion requests and applicable privacy rights.",
        },
      ]}
    />
  );
}
