import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { DetailActions } from "@/features/discovery/detail-actions";
import { PreviewSave } from "@/features/discovery/preview-save";
import { ApplyLink } from "@/features/discovery/apply-link";
import { categories, formatPrice, formats, locations, organizers, workshops, type Workshop } from "@/features/discovery/workshops";
import { details, organizerDescriptions, registration, relatedWorkshops } from "@/features/discovery/workshop-details";
import "./details.css";

type Props = PageProps<"/workshops/[slug]">;
const fullDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

async function findWorkshop(params: Props["params"]) {
  const { slug } = await params;
  const workshop = workshops.find(item => item.slug === slug);
  if (!workshop) notFound();
  return workshop;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const workshop = await findWorkshop(params);
  return { title: workshop.title, description: details[workshop.slug].description };
}

function Poster({ workshop }: { workshop: Workshop }) {
  const { poster, category } = workshop;
  return (
    <div className={`detail-poster ${categories[category].accent}`} aria-hidden="true">
      <p className="public-eyebrow">
        <span className="hidden sm:inline">[ Experiment / Make / Share ]</span>
        <span className="sm:hidden">[ Make something new ]</span>
      </p>
      <p className="public-display" data-long={poster.some(word => word.length > 10) || undefined}>
        <span>{poster[0]}</span>{" "}<span>{poster[1]}</span>
        {workshop.slug === "creative-coding-lab" && <span>Repeat.</span>}
      </p>
      <svg viewBox="0 0 5 5" fill="currentColor" focusable="false">
        <path d="M0 0h1v1H0zM2 0h1v1H2zM4 0h1v1H4zM1 1h1v1H1zM3 1h1v1H3zM1 3h1v1H1zM3 3h1v1H3zM0 4h1v1H0zM2 4h1v1H2zM4 4h1v1H4z" />
      </svg>
    </div>
  );
}

function RegistrationPanel({ workshop }: { workshop: (typeof workshops)[number] }) {
  const { deadline }: Workshop = workshop;
  const place = workshop.format === "online" ? formats.online : [locations[workshop.location], formats[workshop.format]].join(" · ");
  const detail = details[workshop.slug];
  const { status, href } = registration(workshop, detail);
  return (
    <section className="detail-registration" aria-label="Workshop details">
      <p className={`detail-status ${href ? "is-open" : ""}`}>{status}</p>
      <time className="public-display block text-[2rem]" dateTime={workshop.date}>
        {fullDate.format(new Date(workshop.date))}
      </time>
      <p className="detail-time">
        {detail.time} · <span className="hidden sm:inline">Tirana time</span>
        <span className="sm:hidden"><span className="sr-only">Tirana time · </span>{place}</span>
      </p>
      <div className="detail-location hidden sm:block">
        <p>{place}</p>
        <p>{workshop.format === "online" ? "Joining details from the organizer" : "Venue confirmed by the organizer"}</p>
      </div>
      <p className="detail-price">{formatPrice(workshop.price)}</p>
      {deadline && (
        <p className="text-body-lg text-muted-foreground">
          Apply by <time dateTime={deadline}>{fullDate.format(new Date(deadline))}</time>
        </p>
      )}
      {href ? <ApplyLink href={href} /> : (
        <button className="detail-disabled" type="button" disabled>Apply unavailable</button>
      )}
      <PreviewSave slug={workshop.slug} title={workshop.title} showLabel />
    </section>
  );
}

function Related({ current }: { current: Workshop }) {
  const related = relatedWorkshops(current);
  if (!related.length) return null;
  return (
    <section className="detail-related" aria-labelledby="related-heading">
      <h2 className="public-display" id="related-heading">Keep exploring.</h2>
      <div>
        {related.map(item => (
          <Link key={item.slug} className={categories[item.category].color} href={`/workshops/${item.slug}`}>
            <p className="public-eyebrow">{categories[item.category].label} / {formatPrice(item.price)}</p>
            <h3 className="public-display">{item.title}</h3>
            <p>View workshop <ArrowUpRight aria-hidden="true" /></p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function WorkshopDetailsPage({ params }: Props) {
  const workshop = await findWorkshop(params);
  const { title, category, organizer, slug } = workshop;
  const { label, color } = categories[category];
  const { description, outcomes, requirements } = details[slug];
  const name = organizers[organizer];
  return (
    <Container className="detail-page">
      <nav aria-label="Breadcrumb" className="detail-crumb">
        <Link href="/workshops">Explore</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/workshops?category=${category}`}>{label}</Link>
        <span className="hidden sm:inline" aria-current="page"> / {title}</span>
      </nav>
      <p className={`public-eyebrow detail-category ${color}`}>{label}</p>
      <h1 className="public-display">{title}</h1>
      <div className="detail-byline">
        <a href="#organizer">By {name}</a>
        <p>Sample listing / design preview</p>
      </div>
      <div className="detail-grid">
        <Poster workshop={workshop} />
        <div className="detail-sidebar">
          <RegistrationPanel workshop={workshop} />
          <aside className="detail-notice">
            <h2 className="public-display text-[2rem]">Good to know</h2>
            <p>The organizer manages registration, availability and any changes. Check their page for current details.</p>
            <a href="#organizer" className="public-text-link">Meet the organizer</a>
          </aside>
        </div>
        <div className="detail-info">
          <h2 className="public-display">About the workshop</h2>
          <p>{description}</p>
          <h2 className="public-display">What you’ll take away</h2>
          <ol>
            {outcomes.map((outcome, index) => (
              <li key={outcome}><span aria-hidden="true" className="public-eyebrow">0{index + 1}</span>{outcome}</li>
            ))}
          </ol>
          <h2 className="public-display">Before you arrive</h2>
          <p>{requirements}</p>
        </div>
      </div>
      <section id="organizer" className="detail-organizer">
        <h2 className="public-display">Meet the organizer</h2>
        <div className="flex items-center gap-4 lg:gap-8">
          <span className={`detail-initials ${color}`} aria-hidden="true">
            {name.split(" ").slice(0, 2).map(word => word[0]).join("")}
          </span>
          <div>
            <h3 className="text-heading-3 font-bold lg:text-heading-2">{name}</h3>
            <p className="mt-2 text-muted-foreground">{organizerDescriptions[organizer]}</p>
          </div>
        </div>
        <DetailActions key={slug} title={title} />
      </section>
      <Related current={workshop} />
    </Container>
  );
}
