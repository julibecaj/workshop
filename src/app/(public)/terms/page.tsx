import type { Metadata } from "next";
import { LegalPage } from "@/features/legal/legal-page";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <LegalPage
      category="Terms"
      title="Terms of service"
      sections={[
        {
          id: "overview",
          title: "Overview",
          text: "WORKSHOP is a discovery and information platform. External organizations deliver workshops. Applications, registration and any payments take place with the organizer.",
        },
        {
          id: "using-workshop",
          title: "Using WORKSHOP",
          text: "Use the preview to explore sample listings. The final terms will describe account responsibilities, acceptable use and how to report incorrect or inappropriate information.",
        },
        {
          id: "external-organizers",
          title: "External organizers",
          text: "Always review the organizer’s own requirements, terms and privacy information before applying or making a payment.",
        },
        {
          id: "platform-responsibilities",
          title: "Platform responsibilities",
          text: "WORKSHOP helps you find opportunities and directs you to organizers. Organizers manage availability, registration, payments, tickets and attendance.",
        },
      ]}
    />
  );
}
