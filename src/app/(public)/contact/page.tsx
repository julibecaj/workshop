import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ContactForm } from "./contact-form";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about WORKSHOP, suggest a partnership or share a workshop idea.",
};

export default function ContactPage() {
  return (
    <Container className="contact-page">
      <div className="contact-intro">
        <p className="public-eyebrow text-link">[ Contact ]</p>
        <h1 className="public-display">Let’s talk.</h1>
        <p className="text-muted-foreground">Questions, ideas or a workshop to share?</p>
      </div>

      <div className="contact-columns">
        <div className="contact-poster" aria-hidden="true">
          <p className="public-display">Good things <span>start with</span> <span>a conversation.</span></p>
          <p className="public-eyebrow text-blueprint-lime">[ People / Ideas / Possibilities ]</p>
          <svg viewBox="0 0 192 126" className="block w-48 max-w-full" aria-hidden="true">
            <path fill="var(--blueprint-lime)" d="M0 0h64v64H0zM64 64h64v62H64zM128 0h64v64h-64z" />
          </svg>
        </div>
        <ContactForm />
        <div className="contact-info">
          <section>
            <h2 className="public-display">Workshop questions?</h2>
            <p>For registration, availability or venue details, <span className="xl:block">contact the workshop organizer directly.</span></p>
          </section>
          <section>
            <h2 className="public-display">Organizers &amp; partners</h2>
            <p>Tell us about your workshop or organization. <span className="xl:block">Include a link and the details you’d like to share.</span></p>
          </section>
        </div>
      </div>
    </Container>
  );
}
