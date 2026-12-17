"use client";

import Link from "next/link";
import { useState } from "react";
import type { Message, Report } from "./model";
import { useAdmin } from "./preview";
import { Badge, Heading, Modal, Results } from "./ui";

type Ticket = Message | Report;

export function Inbox({ kind }: { kind: Ticket["kind"] }) {
  const { messages, reports, workshops, saveMessage, saveReport, confirm, notify } = useAdmin();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [id, setId] = useState("");
  const contact = kind === "message";
  const title = contact ? "Messages" : "Reports";
  const tickets: Ticket[] = contact ? messages : reports;
  const statuses = contact ? ["New", "Read", "Resolved"] : ["New", "Reviewing", "Resolved", "Dismissed"];
  const current = tickets.find(item => item.id === id);
  const label = (item: Ticket) => item.kind === "message" ? item.subject :
    workshops.find(w => w.id === item.workshopId)?.title ?? "Unavailable workshop";
  const results = tickets.filter(item => {
    const terms = item.kind === "message" ? [item.name, item.topic, item.email] : [item.reason];
    return (!filter || filter === item.status) &&
      [label(item), item.body, ...terms].join(" ").toLowerCase().includes(search.trim().toLowerCase());
  });

  function finish(next: Ticket) {
    if (next.kind === "message") saveMessage(next);
    else saveReport(next);
    setId("");
    notify(title + " · Preview status updated to " + next.status.toLowerCase() + ".");
  }

  function resolve(next: Ticket, action: string) {
    confirm(action + " " + next.kind + "?", next.kind === "report"
      ? "Only this report will change. The workshop stays as it is."
      : "This closes the sample conversation. No email will be sent.", () => finish(next));
  }

  return (
    <>
      <Heading title={title} intro={contact ? "Review fictional contact requests. No email is sent." :
        "Review each submission manually. Reports never change a listing automatically."} />
      <div className="admin-filters">
        <label>Search {title.toLowerCase()}
          <input type="search" maxLength={100} value={search} onChange={e => setSearch(e.target.value)}
            placeholder={contact ? "Subject, sender or message" : "Workshop, reason or description"} />
        </label>
        <label>Status
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            {statuses.map(s => <option key={s} value={s}>{contact && s === "New" ? "Unread" : s}</option>)}
          </select>
        </label>
      </div>
      <Results empty={!results.length}>
        <table className="admin-table">
          <caption className="sr-only">{title}</caption>
          <thead><tr>
            <th scope="col">{contact ? "Message" : "Workshop"}</th>
            <th scope="col">{contact ? "Sender" : "Reason"}</th>
            <th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th>
          </tr></thead>
          <tbody>
            {results.map(item => (
              <tr key={item.id}>
                <th scope="row">{label(item)}<small>{item.date}</small></th>
                <td data-label={contact ? "Sender" : "Reason"}>{item.kind === "message" ? item.name : item.reason}</td>
                <td data-label="Status"><Badge>{contact && item.status === "New" ? "Unread" : item.status}</Badge></td>
                <td><button className="admin-link" aria-haspopup="dialog" aria-label={"View " + label(item)}
                  onClick={() => {
                    setId(item.id);
                    if (item.kind === "message" && item.status === "New") saveMessage({ ...item, status: "Read" });
                  }}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Results>
      {current && <Modal title={label(current)} onClose={() => setId("")}>
        <p className="text-muted-foreground">{current.date} · {current.status}</p>
        {current.kind === "message" ? (
          <p className="mt-3 font-bold">{current.topic} · {current.name} · {current.email}</p>
        ) : <>
          <p className="mt-3 font-bold">{current.reason}</p>
          <Link href={`/admin/workshops/${current.workshopId}/edit`} className="admin-link">Review workshop</Link>
        </>}
        <p className="my-6 text-lg">{current.body}</p>
        <div className="flex flex-wrap gap-3">
          {current.kind === "message" ? <>
            {current.status !== "Resolved" && <button className="admin-btn"
              onClick={() => resolve({ ...current, status: "Resolved" }, "Resolve")}>Resolve message</button>}
            <button className="admin-btn secondary" onClick={() => finish({ ...current, status: "New" })}>Mark unread</button>
          </> : <>
            {current.status === "New" && <button className="admin-btn"
              onClick={() => finish({ ...current, status: "Reviewing" })}>Start review</button>}
            {(current.status === "New" || current.status === "Reviewing") && <>
              <button className="admin-btn secondary" onClick={() => resolve({ ...current, status: "Resolved" }, "Resolve")}>Resolve report</button>
              <button className="admin-btn secondary" onClick={() => resolve({ ...current, status: "Dismissed" }, "Dismiss")}>Dismiss report</button>
            </>}
          </>}
          <button className="admin-link" onClick={() => setId("")}>Close</button>
        </div>
      </Modal>}
    </>
  );
}
