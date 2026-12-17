import { useState, type ReactNode } from "react";
import { Input } from "@/components/ui/field";
import { Badge, Heading, Results } from "./ui";
import "./people.css";

type Row = {
  id: string;
  name: string;
  detail: string;
  status: string;
  search: string;
  logo?: ReactNode;
};

type ListProps = {
  rows: Row[];
  onOpen: (id: string) => void;
  onAdd?: () => void;
};

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function PeopleList({ rows, onOpen, onAdd }: ListProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const noun = onAdd ? "organizer" : "member";
  const title = onAdd ? "Organizers" : "Users";
  const detail = onAdd ? "Website" : "Role";
  const action = onAdd ? "Edit" : "View";
  const term = normalize(search.trim());
  const filtered = rows.filter(item =>
    (!status || item.status === status) && normalize(item.name + " " + item.search).includes(term)
  );
  const selected = filtered.find(row => row.id === selectedId) ?? filtered[0];

  return (
    <>
      <Heading title={title} action={onAdd && <button className="admin-btn" onClick={onAdd}>Add organizer</button>} />
      <div className="admin-filters">
        <label>
          Search {noun}s
          <Input type="search" placeholder={onAdd ? "Name or website" : "Name or email"}
            value={search} onChange={event => setSearch(event.target.value)} maxLength={100} />
        </label>
        <label>
          Status
          <select value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">{onAdd ? "All organizers" : "All accounts"}</option>
            <option>Active</option>
            <option>{onAdd ? "Inactive" : "Suspended"}</option>
          </select>
        </label>
      </div>
      <Results empty={!filtered.length}>
        <table className="admin-table">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr>
              <th scope="col">{onAdd ? "Organizer" : "Member"}</th><th scope="col">{detail}</th>
              <th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => (
              <tr key={row.id}>
                <td data-label={onAdd ? "Organizer" : "Member"}>
                  <label className="people-select">
                    <input type="radio" name="selection" aria-label={`Select ${row.name}`}
                      checked={selected?.id === row.id} onChange={() => setSelectedId(row.id)} />
                    {row.logo}
                    <span>{row.name}{!onAdd && " · Sample"}</span>
                  </label>
                </td>
                <td data-label={detail}>{row.detail}</td>
                <td data-label="Status"><Badge>{row.status}</Badge></td>
                <td data-label="Actions">
                  <button className="admin-link" aria-haspopup="dialog" aria-label={`${action} ${row.name}`}
                    onClick={() => { setSelectedId(row.id); onOpen(row.id); }}>{action}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <section className={`admin-panel people-panel ${onAdd ? "border-blueprint-violet" : "border-blueprint-primary"}`}>
          <h2 className="admin-display">{onAdd ? "Organizer information" : "Account moderation"}</h2>
          {onAdd ? (
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3>Public details</h3>
                <p>Name, description, logo and website.</p>
              </div>
              <div>
                <h3>Internal details</h3>
                <p>Contact person, email and editorial notes.<br />These are never displayed publicly.</p>
              </div>
            </div>
          ) : (
            <p>Review account information before changing a member’s status.<br />
              Suspension and reactivation require a separate confirmation.<br />
              Passwords are never visible to administrators.</p>
          )}
          {selected && <button className="admin-btn secondary" aria-haspopup="dialog" onClick={() => onOpen(selected.id)}>
            View selected {noun}
          </button>}
        </section>
      </Results>
    </>
  );
}
