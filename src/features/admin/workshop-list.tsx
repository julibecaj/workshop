"use client";

import Link from "next/link";
import { useState } from "react";
import { categories } from "@/features/discovery/workshops";
import { validateListing } from "./editor-validation";
import { type Listing, type Publication } from "./model";
import { useAdmin } from "./preview";
import { Badge, Heading, Modal, Results } from "./ui";

const actions: Record<Publication, [string, Publication][]> = {
  Published: [["Unpublish", "Unpublished"], ["Archive", "Archived"]],
  Draft: [["Publish", "Published"], ["Archive", "Archived"]],
  Unpublished: [["Republish", "Published"], ["Archive", "Archived"]],
  Archived: [["Restore as unpublished", "Unpublished"]],
};

export function WorkshopTable({ items, compact = false }: { items: Listing[]; compact?: boolean }) {
  const { organizers, workshops, saveWorkshop, confirm, notify } = useAdmin();
  const [active, setActive] = useState<Listing | null>(null);
  const [error, setError] = useState("");
  const organizer = (id: string) => organizers.find(org => org.id === id)?.name ?? "Unassigned";

  function change(item: Listing, action: string, status: Publication) {
    if (status === "Published") {
      const errors = Object.values(validateListing(item, workshops, organizers, true));
      if (errors.length) {
        setError("Edit before publishing. " + errors.join(" "));
        return;
      }
    }
    confirm(action + " workshop?", item.title + " will be marked " + status.toLowerCase() + ".", () => {
      saveWorkshop({ ...item, status, publishedBefore: item.publishedBefore || status === "Published" });
      setActive(null);
      notify("Preview updated. " + item.title + " · " + status);
    });
  }

  return (
    <>
      <table className="admin-table">
        <caption className="sr-only">{compact ? "Recently updated workshops" : "Workshop listings"}</caption>
        <thead><tr><th scope="col">Workshop</th><th scope="col">Organizer</th><th scope="col">Status</th>
          <th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <th scope="row"><span>{item.title}</span>
                {!compact && <small>{[item.category, item.location || item.format, item.startDate || "Date pending", item.event].filter(Boolean).join(" · ")}</small>}
              </th>
              <td data-label="Organizer">{organizer(item.organizer)}</td>
              <td data-label="Status"><div><Badge>{item.status}</Badge>
                {!compact && <small>Deadline {item.deadline || "unknown"}</small>}</div></td>
              <td><div className="flex flex-wrap gap-x-3">
                <Link href={`/admin/workshops/${item.id}/edit`} className="admin-link" aria-label={"Edit " + item.title}>Edit</Link>
                {!compact && <button className="admin-link" aria-haspopup="dialog" aria-label={"More actions for " + item.title}
                  onClick={() => { setError(""); setActive(item); }}>More</button>}
              </div></td>
            </tr>
          ))}
        </tbody>
      </table>
      {active && <Modal title={active.title} onClose={() => setActive(null)}>
        <p>{active.status} · {active.registration} registration</p>
        <div className="my-6 flex flex-wrap gap-3">
          {actions[active.status].map(([label, status]) =>
            <button className="admin-btn secondary" key={label} onClick={() => change(active, label, status)}>{label}</button>)}
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="admin-link" onClick={() => setActive(null)}>Close</button>
      </Modal>}
    </>
  );
}

export function WorkshopList({ drafts }: { drafts: boolean }) {
  const { workshops, organizers } = useAdmin();
  const [filters, setFilters] = useState({ term: "", status: drafts ? "Draft" : "", category: "", sort: "" });
  const [limit, setLimit] = useState(4);
  const field = (name: keyof typeof filters) => ({
    value: filters[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setFilters({ ...filters, [name]: event.target.value });
      setLimit(4);
    },
  });
  const matches = workshops.filter(w => {
    const name = organizers.find(o => o.id === w.organizer)?.name ?? "";
    return (!filters.status || filters.status === w.status) && (!filters.category || filters.category === w.category) &&
      [w.title, name, w.location].join(" ").toLowerCase().includes(filters.term.trim().toLowerCase());
  });
  if (filters.sort === "date") matches.sort((a, b) => (a.startDate || "9999").localeCompare(b.startDate || "9999"));
  if (filters.sort === "deadline") matches.sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"));
  return (
    <>
      <Heading title="Workshops" action={<Link className="admin-btn" href="/admin/workshops/new">New workshop</Link>} />
      <div className="admin-filters listing-filters">
        <label>Search workshops<input type="search" maxLength={100} placeholder="Title or organizer" {...field("term")} /></label>
        <label>Status<select {...field("status")}><option value="">All statuses</option>
          {Object.keys(actions).map(status => <option key={status}>{status}</option>)}</select></label>
        <label>Category<select {...field("category")}><option value="">All categories</option>
          {Object.values(categories).map(({ label }) => <option key={label}>{label}</option>)}</select></label>
      </div>
      <div className="admin-sort">
        <p className="admin-pixel" aria-live="polite">{matches.length} {matches.length === 1 ? "listing" : "listings"}</p>
        <select aria-label="Sort workshops" {...field("sort")}>
          <option value="">Recently updated</option><option value="date">Start date</option><option value="deadline">Deadline</option>
        </select>
      </div>
      <Results empty={!matches.length}>
        <WorkshopTable items={matches.slice(0, limit)} />
        <div className="admin-more">
          <p>Showing {Math.min(matches.length, limit)} of {matches.length} {matches.length === 1 ? "listing" : "listings"}</p>
          {matches.length > limit && <button className="admin-btn secondary" onClick={() => setLimit(limit + 4)}>Load more</button>}
        </div>
      </Results>
      <aside className="admin-hint">
        <h2 className="admin-display">Publish with confidence</h2>
        <p>Only published workshops appear in public discovery. Preview changes stay in this workspace.</p>
      </aside>
    </>
  );
}
