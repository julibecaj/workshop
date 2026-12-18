import Image from "next/image";
import Form from "next/form";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { WorkshopCard } from "@/features/discovery/workshop-card";
import { featuredWorkshops, locations } from "@/features/discovery/workshops";

const steps = [
  ["Find your thing", "Explore topics, places and new possibilities.", "Find your thing"],
  ["Make it happen", "Check the details. Save what catches your eye.", "Save what catches your eye"],
  ["Show up curious", "Register directly on the organizer’s website.", "Register with the organizer"],
] as const;

export default function HomePage() {
  return (
    <>
      <section className="home-hero">
        <Container className="home-hero-inner">
          <div className="home-hero-copy">
            <p className="public-eyebrow text-link">
              <span className="lg:hidden">[ Make room for new ]</span>
              <span className="hidden lg:inline">A space for your next idea.</span>
            </p>
            <h1 className="public-display home-title"><span>Learn.</span>{" "}<span>Create.</span>{" "}<span>Explore.</span></h1>
            <p className="home-description">Workshops that turn curiosity into something real.</p>
            <p className="hidden text-muted-foreground lg:block">Find your people. Try a new skill. Make your next move.</p>
          </div>
          <div className="home-art">
            <Image src="/brand/home-mark.svg" alt="" width={432} height={240} className="home-mark-desktop" priority />
            <Image src="/brand/home-mark-mobile.svg" alt="" width={240} height={96} className="home-mark-mobile" priority />
            <span className="public-eyebrow home-art-caption">[ Open to what’s next ]</span>
            <div className="home-art-note">
              <div><span className="public-eyebrow text-blueprint-primary">The next thing</span><strong>Starts with you.</strong></div>
              <p className="public-display">Discover.<br />Do. Repeat.</p>
            </div>
          </div>
        </Container>
      </section>
      <div className="home-category-strip">
        <Container><p>Technology + Design + Art + Business + Education + Stay curious</p></Container>
      </div>
      <Container className="home-discovery">
        <Form action="/workshops" role="search" className="home-search">
          <label>
            <span>What do you want to learn?</span>
            <input name="q" type="search" maxLength={100} placeholder="Search a topic, skill or workshop" className="public-field" />
          </label>
          <label className="home-search-location">
            <span>Where</span>
            <select name="location" defaultValue="" className="public-field">
              <option value="">All locations</option>
              {Object.entries(locations).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
            </select>
          </label>
          <Button type="submit" className="public-action">Find workshops <ArrowUpRight aria-hidden="true" /></Button>
        </Form>
        <section aria-labelledby="featured-heading" className="home-featured">
          <div className="home-featured-heading">
            <h2 id="featured-heading" className="public-display text-display-md">Good things are happening.</h2>
            <Link href="/workshops" className="public-text-link home-view-desktop">View all workshops <ArrowUpRight aria-hidden="true" size={18}/></Link>
          </div>
          <div className="workshop-grid home-workshop-grid">
            {featuredWorkshops.map((workshop) => <WorkshopCard key={workshop.slug} workshop={workshop} />)}
          </div>
          <Link href="/workshops" className="public-text-link home-view-mobile">View all workshops <ArrowUpRight aria-hidden="true" size={22}/></Link>
          <p className="mt-6 text-caption text-muted-foreground">Illustrative listings. All workshops and organizers shown are fictional.</p>
        </section>
      </Container>
      <section className="home-curiosity">
        <Container className="home-curiosity-inner">
          <div>
            <p className="public-eyebrow text-blueprint-lime">No experience required.</p>
            <h2 className="public-display text-display-lg">Just curiosity.</h2>
          </div>
          <div>
            <p className="home-curiosity-lead">A new skill starts with showing up.</p>
            <p className="mb-6 hidden text-blueprint-cool-gray lg:block">Browse. Find your fit. Register with the organizer.</p>
            <Link href="/workshops?price=free" className="public-action public-action-lime">Explore free workshops <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
        </Container>
      </section>
      <Container className="home-steps">
        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="public-display text-display-sm">How it works</h2>
          <ol>
            {steps.map(([title, description, mobile], index) => (
              <li key={title}>
                <span className="home-step-number" aria-hidden="true">0{index + 1}</span>
                <div>
                  <h3><span className="hidden md:inline">{title}</span><span className="md:hidden">{mobile}</span></h3>
                  <p className="hidden text-muted-foreground md:block">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="home-account-banner">
            <div className="hidden md:block">
              <p className="public-display text-display-sm">You bring the curiosity.</p>
              <p>Save your favourites and build your next chapter.</p>
            </div>
            <Link href="/register" className="public-action">Create an account <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
        </section>
      </Container>
    </>
  );
}
