import { categories } from "@/features/discovery/workshops";
import { PreviewImage } from "./images";
import { isHttps, type Listing } from "./model";
import { useAdmin } from "./preview";
import { Modal } from "./ui";

export function ListingPreview({ item, onClose }: { item: Listing; onClose: () => void }) {
  const { organizers } = useAdmin();
  const organizer = organizers.find(entry => entry.id === item.organizer);
  const category = Object.values(categories).find(entry => entry.label === item.category);
  const date = (day: string, time: string) => [day, time].filter(Boolean).join(" ");
  const schedule = [date(item.startDate, item.startTime), date(item.endDate, item.endTime)].filter(Boolean);
  const content = [
    ["About the workshop", item.description], ["Activities", item.activities],
    ["What you’ll learn", item.outcomes], ["Requirements", item.requirements],
    ["Eligibility", item.eligibility], ["Experience level", item.level],
    ["Languages", item.languages], ["Certificate available", item.certificate],
    ["Public contact", item.publicContact], ["Registration", item.registration],
    ["Application deadline", date(item.deadline, item.deadlineTime)],
    ["Registration website", isHttps(item.url) ? new URL(item.url).hostname : ""],
  ];
  return (
    <Modal title="Preview listing" onClose={onClose}>
      <p className="mb-4 text-muted-foreground">Unsaved preview. Registration is disabled.</p>
      <article className="editor-preview">
        {item.poster[0] ? <PreviewImage media={item.poster[0]} /> : (
          <div className={`p-6 text-blueprint-ink ${category?.color ?? "bg-blueprint-lime"}`}>
            <p className="font-decorative uppercase">{item.category || "Workshop"}</p>
            <p aria-hidden="true" className="admin-display mt-5 text-5xl">{item.title || "Untitled workshop"}</p>
          </div>
        )}
        <h3 className="mt-6 text-2xl font-bold">{item.title || "Untitled workshop"}</h3>
        <p>{organizer?.name}</p>
        <p className="mt-4">{item.shortDescription}</p>
        {item.event && <strong>{item.event}</strong>}
        <p>{schedule.length ? schedule.join(" – ") + " · " + item.timezone : "Schedule to be confirmed"}</p>
        <p>{[item.format, item.location, item.venue, item.address].filter(Boolean).join(" · ")}</p>
        <p>{item.priceType === "Paid" && item.amount ? item.amount + " " + item.currency :
          item.priceType === "Free" ? "Free" : "Price to be confirmed"}</p>
        {content.map(([label, value]) => value && <section className="mt-5" key={label}>
          <h4 className="font-bold">{label}</h4><p className="whitespace-pre-line">{value}</p>
        </section>)}
        {item.images.map((media, index) => <PreviewImage key={index} media={media} />)}
      </article>
      <button className="admin-btn secondary mt-6" onClick={onClose}>Back to editor</button>
    </Modal>
  );
}
