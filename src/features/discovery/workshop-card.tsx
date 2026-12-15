import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories, fixtureToday, formatPrice, formats, locations, organizers, type Workshop } from "./workshops";
import { PreviewSave } from "./preview-save";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export function WorkshopCard({ workshop }: { workshop: Workshop }) {
  const category = categories[workshop.category];
  const titleId = `workshop-${workshop.slug}`;
  const displayStatus = workshop.availability === "open"
    ? (workshop.deadline && workshop.deadline <= "2026-12-16" && workshop.deadline >= fixtureToday ? "Closing soon" : null)
    : { full: "Full", closed: "Closed", "not-yet-open": "Not yet open", unknown: "Availability unknown" }[workshop.availability ?? "unknown"];

  return (
    <article className="workshop-card" aria-labelledby={titleId}>
      <div className={`workshop-poster ${category.color}`}>
        <p className="public-eyebrow">{category.label}</p>
        <p className="workshop-poster-title" aria-hidden="true">
          <span>{workshop.poster[0]}</span><span>{workshop.poster[1]}</span>
        </p>
        <PreviewSave title={workshop.title} />
      </div>
      <div className="workshop-card-info">
        <h3 id={titleId}>{workshop.title}</h3>
        <p className="text-muted-foreground">{organizers[workshop.organizer]} · {locations[workshop.location]}{workshop.format === "hybrid" ? ` · ${formats.hybrid}` : ""}</p>
        <p><time dateTime={workshop.date}>{dateFormat.format(new Date(workshop.date))}</time>{displayStatus && <span className="workshop-status">{displayStatus}</span>}</p>
        <div className="workshop-card-foot">
          <span className="font-bold">{formatPrice(workshop.price)}</span>
          <Link href={`/workshops/${workshop.slug}`} className="public-text-link" aria-label={`View workshop: ${workshop.title}`}>
            View workshop <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
