import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import "./about.css";

export const metadata: Metadata = {
  title: "About",
  description: "How WORKSHOP helps people discover workshops in Albania and register directly with organizers.",
};

export default function AboutPage() {
  return (
    <div className="about-page">
      <Container className="about-hero">
        <div>
          <p className="public-eyebrow text-link">[ About WORKSHOP ]</p>
          <h1 className="public-display">Curiosity is <span className="block">a starting point.</span></h1>
          <p className="text-muted-foreground">We help people find workshops worth showing up for.</p>
        </div>
        <div className="about-art" aria-hidden="true">
          <svg viewBox="0 0 448 364" className="block w-full" aria-hidden="true">
            <path fill="var(--blueprint-lime)" d="M48 72h80v80H48zM208 72h80v80h-80z" />
            <path fill="var(--blueprint-cyan)" d="M128 152h80v80h-80zM288 152h80v80h-80z" />
          </svg>
          <p className="public-eyebrow">[ Make room for new ]</p>
        </div>
      </Container>

      <section className="bg-blueprint-ink text-blueprint-white">
        <Container className="about-band">
          <h2 className="public-display">
            New skills. <span className="block text-blueprint-lime">New perspectives.</span>
          </h2>
          <p>
            A place to discover creative learning,{" "}
            <span className="xl:block">independent spaces and hands-on experiences.</span>{" "}
            For people who never stop being curious.
          </p>
        </Container>
      </section>

      <Container>
        <div className="about-columns">
          <section>
            <h2 className="public-display">Discovery made simple.</h2>
            <p>
              Find workshops by topic, location, format or price.{" "}
              <span className="xl:block">Read what you need to know before taking the next step.</span>{" "}
              Save ideas for later, or register with the organizer.
            </p>
          </section>
          <section>
            <h2 className="public-display">Clear responsibilities.</h2>
            <p>
              WORKSHOP helps you discover opportunities.{" "}
              <span className="xl:block">Each organizer manages their workshop, registration,</span>{" "}
              availability and participant communication.
            </p>
          </section>
        </div>
        <div className="about-columns about-actions">
          <section>
            <h2 className="public-display">For people who stay curious.</h2>
            <p>Start with an interest. Leave with a new possibility.</p>
            <Link href="/workshops" className="public-action">
              Explore workshops <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </section>
          <section>
            <h2 className="public-display">For people who teach.</h2>
            <p>Run a workshop? Tell us what you’re making happen.</p>
            <Link href="/contact" className="public-action about-contact">
              Contact WORKSHOP <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </section>
        </div>
        <p className="about-signoff public-eyebrow text-link">Learn. Create. Explore.</p>
      </Container>
    </div>
  );
}
