"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Input, Textarea, isValidEmail } from "@/components/ui/field";
import { ImagePicker, PreviewImage } from "./images";
import { isHttps, slugify, type Organizer } from "./model";
import { PeopleList } from "./people-list";
import { useAdmin } from "./preview";
import { Modal } from "./ui";

type EditorProps = {
  organizer?: Organizer;
  onClose: () => void;
  onSaved: (item: Organizer) => void;
};

function host(value: string) {
  return URL.parse(value)?.hostname.replace(/^www\./, "") ?? "";
}

export function OrganizerEditor({ organizer, onClose, onSaved }: EditorProps) {
  const { organizers, workshops, saveOrganizer, confirm, notify } = useAdmin();
  const [logo, setLogo] = useState(organizer?.logo ?? []);
  const [error, setError] = useState("");
  const errorId = useId();
  const related = workshops.filter(item => item.organizer === organizer?.id);
  const current = organizers.find(item => item.id === organizer?.id);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (form.querySelector(".admin-picker:disabled")) return;
    const data = new FormData(form);
    const read = (field: string) => String(data.get(field) ?? "").trim();
    const name = read("name");
    const website = read("website");
    const social = read("social");
    function invalidEmail(field: string) {
      return read(field) && (!isValidEmail(read(field)) || !(form.elements.namedItem(field) as HTMLInputElement).validity.valid);
    }
    const invalid = !name ? "name" :
      website && !isHttps(website) ? "website" :
      invalidEmail("email") ? "email" :
      social && !social.split(/\r?\n/).every(line => isHttps(line.trim())) ? "social" :
      invalidEmail("internalEmail") ? "internalEmail" : "";
    if (invalid) {
      setError(invalid);
      (form.elements.namedItem(invalid) as HTMLElement).focus();
      return;
    }
    setError("");
    const rejected = form.querySelector<HTMLInputElement>('.admin-picker [aria-invalid="true"]');
    if (rejected) {
      rejected.focus();
      return;
    }
    const duplicate = organizers.find(item => item.id !== current?.id &&
      (slugify(name) === slugify(item.name) || (website && host(website) === host(item.website))));
    const item: Organizer = {
      id: current?.id ?? crypto.randomUUID(), active: current?.active ?? true, name, website, social, logo,
      description: read("description"), email: read("email"), location: read("location"),
      internal: { name: read("contact"), email: read("internalEmail"), phone: read("phone"), notes: read("notes") },
    };
    function save() {
      saveOrganizer(item);
      onSaved(item);
      onClose();
      notify(`${name} saved in this preview.`);
    }
    if (duplicate) {
      confirm("Possible duplicate", `${duplicate.name} has a similar name or website. Save this organizer anyway?`, save);
    } else save();
  }

  function changeStatus() {
    if (!current) return;
    confirm(`${current.active ? "Deactivate" : "Reactivate"} ${current.name}?`,
      "Only the preview status will change. Existing workshops will stay linked.", () => {
        saveOrganizer({ ...current, active: !current.active });
        notify(`${current.name} is now ${current.active ? "inactive" : "active"} in the preview.`);
      });
  }

  return (
    <Modal title={organizer ? "Edit organizer" : "Add organizer"} onClose={onClose}>
      <p className="mb-5 text-muted-foreground">Use fictional details only. Nothing will be published or uploaded.</p>
      <form className="admin-form organizer-editor" autoComplete="off" method="dialog" noValidate onSubmit={submit}>
        <fieldset>
          <legend>Public details</legend>
          <label>Organizer name
            <Input name="name" defaultValue={organizer?.name} required maxLength={120}
              aria-invalid={error === "name"} aria-describedby={error === "name" ? errorId : undefined}
              onChange={() => setError("")} />
          </label>
          {error === "name" && <p id={errorId} role="alert">Enter an organizer name.</p>}
          <label>Public description
            <Textarea name="description" defaultValue={organizer?.description} maxLength={2000} />
          </label>
          <label>Website
            <Input name="website" type="url" placeholder="https://studio.example" defaultValue={organizer?.website}
              aria-invalid={error === "website"} aria-describedby={error === "website" ? errorId : undefined}
              onChange={() => setError("")} maxLength={2048} />
          </label>
          {error === "website" && <p id={errorId} role="alert">Enter a public HTTPS website without credentials.</p>}
          <label>Public email
            <Input name="email" type="email" defaultValue={organizer?.email} maxLength={254}
              aria-invalid={error === "email"} aria-describedby={error === "email" ? errorId : undefined}
              onChange={() => setError("")} />
          </label>
          {error === "email" && <p id={errorId} role="alert">Enter a valid public email address.</p>}
          <label>Social links
            <Textarea name="social" placeholder="One HTTPS link per line" defaultValue={organizer?.social}
              aria-invalid={error === "social"} aria-describedby={error === "social" ? errorId : undefined}
              onChange={() => setError("")} maxLength={4096} rows={2} />
          </label>
          {error === "social" && <p id={errorId} role="alert">Enter one valid HTTPS link per line.</p>}
          <label>Location<Input name="location" defaultValue={organizer?.location} maxLength={120} /></label>
          <ImagePicker kind="logo" value={logo} onChange={setLogo} />
        </fieldset>
        <fieldset>
          <legend>Internal details</legend>
          <p>Excluded from public listings. Use sample information only.</p>
          <label>Contact person<Input name="contact" defaultValue={organizer?.internal.name} maxLength={100} /></label>
          <label>Internal email
            <Input name="internalEmail" type="email" defaultValue={organizer?.internal.email} maxLength={254}
              aria-invalid={error === "internalEmail"} aria-describedby={error === "internalEmail" ? errorId : undefined}
              onChange={() => setError("")} />
          </label>
          {error === "internalEmail" && <p id={errorId} role="alert">Enter a valid internal email address.</p>}
          <label>Internal phone<Input name="phone" type="tel" defaultValue={organizer?.internal.phone} maxLength={40} /></label>
          <label>Editorial notes<Textarea name="notes" defaultValue={organizer?.internal.notes} maxLength={2000} /></label>
        </fieldset>
        <div className="flex flex-wrap gap-3">
          <button className="admin-btn" type="submit">{organizer ? "Save changes" : "Create organizer"}</button>
          <button className="admin-btn secondary" type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
      {current && (
        <section className="mt-8 border-t border-border pt-6">
          <h3 className="text-xl font-bold">Associated workshops</h3>
          <ul>
            {related.map(item => <li key={item.id}>
              <Link className="admin-link" href={`/admin/workshops/${item.id}/edit`}>{item.title} · {item.status}</Link>
            </li>)}
          </ul>
          {!related.length && <p>No associated workshops.</p>}
          <p className="mt-6" role="status">Status · {current.active ? "Active" : "Inactive"}</p>
          <button className="admin-link" type="button" onClick={changeStatus} aria-haspopup="dialog">
            {current.active ? "Deactivate organizer" : "Reactivate organizer"}
          </button>
        </section>
      )}
    </Modal>
  );
}

export function Organizers() {
  const { organizers } = useAdmin();
  const [editor, setEditor] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  return (
    <>
      <PeopleList key={revision} onOpen={setEditor} onAdd={() => setEditor("")}
        rows={organizers.map(item => ({
          id: item.id, name: item.name, detail: host(item.website) || "No website",
          status: item.active ? "Active" : "Inactive", search: item.website,
          logo: item.logo[0] && <PreviewImage media={item.logo[0]} />,
        }))} />
      {editor !== null && (
        <OrganizerEditor organizer={organizers.find(item => item.id === editor)} onClose={() => setEditor(null)}
          onSaved={() => { if (!editor) setRevision(value => value + 1); }} />
      )}
    </>
  );
}
