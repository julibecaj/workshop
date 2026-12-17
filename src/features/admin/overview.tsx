"use client";

import Link from "next/link";
import { fixtureToday } from "@/features/discovery/workshops";
import { useAdmin } from "./preview";
import { Heading } from "./ui";
import { WorkshopTable } from "./workshop-list";

export function Overview() {
  const { workshops, users, organizers, messages, reports } = useAdmin();
  const published = workshops.filter(w => w.status === "Published");
  const unread = messages.filter(m => m.status === "New").length;
  const openReports = reports.filter(r => ["New", "Reviewing"].includes(r.status)).length;
  const stats = [
    ["Published workshops", published.length, "border-blueprint-primary"],
    ["Drafts to finish", workshops.filter(w => w.status === "Draft").length, "border-blueprint-yellow"],
    ["Organizers", organizers.length, "border-blueprint-violet"],
    ["Members", users.filter(u => u.role === "Member").length, "border-blueprint-lime"],
  ] as const;
  const upcoming = published.filter(item => !item.event && item.startDate >= fixtureToday)
    .sort((a, b) => a.startDate.localeCompare(b.startDate)).slice(0, 3);
  return (
    <>
      <Heading title="Make good things happen." section="Overview" />
      <dl className="admin-stats">
        {stats.map(([label, count, color]) => (
          <div key={label} className={color}>
            <dt>{label}</dt>
            <dd className="admin-display">{String(count).padStart(2, "0")}</dd>
          </div>
        ))}
      </dl>
      <div className="admin-recent">
        <h2 className="admin-display">Recently updated</h2>
        <Link className="admin-btn" href="/admin/workshops/new">New workshop</Link>
      </div>
      <WorkshopTable items={workshops.slice(0, 3)} compact />
      <aside className="admin-drafts">
        <h2 className="admin-display">Ready to publish?</h2>
        <p>Check the dates, location and registration link before a listing goes live.</p>
        <Link href="/admin/workshops?status=Draft">Open drafts</Link>
      </aside>
      <div className="admin-bottom">
        <section>
          <h2 className="admin-display">Upcoming workshops</h2>
          {upcoming.length === 0 && <p>No upcoming workshops.</p>}
          {upcoming.map(item => <p key={item.id}>
            <time dateTime={item.startDate}>{item.startDate}</time>{" "}
            <Link className="admin-link" href={`/admin/workshops/${item.id}/edit`}>{item.title}</Link>
            {item.deadline && <small className="block text-muted-foreground">Apply by {item.deadline}</small>}
          </p>)}
        </section>
        <section>
          <h2 className="admin-display">Review queue</h2>
          <Link className="admin-link" href="/admin/messages">{unread} unread {unread === 1 ? "message" : "messages"}</Link>
          <Link className="admin-link" href="/admin/reports">{openReports} open {openReports === 1 ? "report" : "reports"}</Link>
          <p>{workshops.filter(w => w.status === "Unpublished").length} unpublished · {workshops.filter(w => w.status === "Archived").length} archived</p>
        </section>
      </div>
    </>
  );
}
