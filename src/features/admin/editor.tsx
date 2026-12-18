"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Input, Label, Textarea } from "@/components/ui/field";
import { useHydrated } from "@/components/ui/use-hydrated";
import { categories, formats } from "@/features/discovery/workshops";
import { blankListing, type Listing } from "./model";
import { useAdmin } from "./preview";
import { useDrafts } from "./drafts";
import { Badge, Heading } from "./ui";
import { ImagePicker } from "./images";
import { OrganizerEditor } from "./organizers";
import { ListingPreview } from "./editor-preview";
import { nextSlug, validateListing } from "./editor-validation";
import "./editor.css";

type Field = Exclude<keyof Listing, "poster" | "images" | "featured" | "publishedBefore">;
type Options = {
  type?: "text" | "time" | "date" | "number" | "url" | "textarea";
  choices?: (string | { label: string; value: string })[];
  placeholder?: string;
};

const indexPath = "/admin/workshops";

export function WorkshopEditor({ id, simulateError }: { id?: string; simulateError: boolean }) {
  const { workshops } = useAdmin();
  const initial = id ? workshops.find(item => item.id === id) : blankListing;
  return (
    <>
      <Heading title={id ? "Edit workshop" : "New workshop"} section="Workshops" />
      {!initial || initial.status === "Archived" ? (
        <div className="mt-12 bg-surface p-6">
          <p>{initial ? "Restore this archived workshop before editing it." : "Workshop not found in this preview."}</p>
          <Link className="admin-btn secondary mt-6" href={indexPath}>Back to workshops</Link>
        </div>
      ) : <Editor key={initial.id} initial={initial} simulateError={simulateError} />}
    </>
  );
}

function Editor({ initial, simulateError }: { initial: Listing; simulateError: boolean }) {
  const router = useRouter();
  const ready = useHydrated();
  const { workshops, organizers, saveWorkshop, confirm, notify } = useAdmin();
  const { pending, setPending, discard } = useDrafts();
  const entry = pending.get(initial.id);
  const [restored] = useState(Boolean(entry));
  // List actions can change publication state while a draft is off screen.
  const draft = entry ? {
    ...entry.listing, status: initial.status, publishedBefore: initial.publishedBefore,
    slug: initial.publishedBefore ? initial.slug : entry.listing.slug,
  } : initial;
  const [attempt, setAttempt] = useState<"draft" | "publish" | null>(null);
  const normalized = {
    ...draft, title: draft.title.trim(), url: draft.url.trim(),
    slug: draft.slug || nextSlug(draft.title, workshops, draft.id),
  };
  const errors = attempt ? validateListing(normalized, workshops, organizers, attempt === "publish") : {};
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(false);
  const [adding, setAdding] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const customSlug = entry?.customSlug ?? Boolean(initial.id);
  const firstAttempt = useRef(true);
  const timer = useRef<number | undefined>(undefined);
  const form = useRef<HTMLFormElement>(null);
  const published = initial.status === "Published";
  const canPublish = !published;
  const isDraft = initial.status === "Draft";
  useLayoutEffect(() => () => window.clearTimeout(timer.current), []);

  function update(change: Partial<Listing>, manualSlug?: boolean) {
    // Poster and gallery checks resolve independently. Merge into the latest
    // draft so neither a slow file nor another picker can undo newer edits.
    setPending(current => {
      const previous = current.get(initial.id);
      const listing = { ...(previous?.listing ?? initial), ...change };
      return new Map(current).set(initial.id, {
        listing,
        customSlug: manualSlug ?? previous?.customSlug ?? customSlug,
      });
    });
    setFailure(false);
  }

  function changeField(key: Field, value: string) {
    const change: Partial<Listing> = { [key]: value };
    if (key === "title" && !customSlug && !initial.publishedBefore) {
      change.slug = nextSlug(value, workshops, initial.id);
    }
    if (key === "priceType" && value !== "Paid") change.amount = "";
    if (key === "currency") change.currency = value.toUpperCase();
    update(change, key === "slug" ? Boolean(value) : undefined);
  }

  function field(key: Field, label: string, { type = "text", choices, placeholder }: Options = {}) {
    const id = "workshop-" + key;
    const props = {
      id, value: draft[key],
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? id + "-error" : undefined,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        changeField(key, event.currentTarget.value),
    };
    return (
      <div className="editor-field">
        <Label htmlFor={id}>{label}</Label>
        {choices ? (
          <select {...props}>
            {placeholder && <option value="">{placeholder}</option>}
            {choices.map(choice => typeof choice === "string"
              ? <option key={choice}>{choice}</option>
              : <option key={choice.value} value={choice.value}>{choice.label}</option>)}
          </select>
        ) : type === "textarea" ? (
          <Textarea {...props} rows={key === "description" ? 5 : 3} placeholder={placeholder} />
        ) : (
          <Input {...props} type={type} placeholder={placeholder} step={type === "number" ? "any" : undefined}
            readOnly={key === "slug" && initial.publishedBefore} />
        )}
        {errors[key] && <p className="mt-2 text-danger" id={id + "-error"}>{errors[key]}</p>}
      </div>
    );
  }

  function save(next: Listing) {
    setBusy(true);
    timer.current = window.setTimeout(() => {
      if (simulateError && firstAttempt.current) {
        firstAttempt.current = false;
        setBusy(false);
        setFailure(true);
        requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[role="alert"]')?.focus());
        return;
      }
      discard(initial.id);
      saveWorkshop({ ...next, id: initial.id || crypto.randomUUID() });
      notify(next.status === "Draft" ? "Draft saved in this preview." :
        published || next.status === "Unpublished" ? "Workshop changes saved in this preview." : "Workshop published in this preview.");
      router.replace(indexPath);
    }, 500);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (event.currentTarget.querySelector(".admin-picker:disabled")) {
      notify("Please wait for the image check to finish.");
      return;
    }
    const publish = published || (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "publish";
    const next: Listing = {
      ...normalized,
      status: publish ? "Published" : initial.status,
      publishedBefore: initial.publishedBefore || publish,
    };
    const invalid = validateListing(next, workshops, organizers, publish);
    setFailure(false);
    setAttempt(publish ? "publish" : "draft");
    if (Object.keys(invalid).length || event.currentTarget.querySelector('.admin-picker [aria-invalid="true"]')) {
      requestAnimationFrame(() => {
        const input = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        const panel = input?.closest("details");
        if (panel) panel.open = true;
        input?.focus();
      });
      return;
    }
    if (publish) {
      confirm(published ? "Save changes to this listing?" : "Publish workshop?",
        "Only this administration preview will change. No listing will go live.", () => save(next));
    } else save(next);
  }

  return (
    <>
      <form className="admin-form admin-editor" ref={form} data-listing={initial.id} autoComplete="off" aria-busy={busy}
        method="dialog" noValidate onSubmit={submit}>
        <fieldset disabled={!ready || busy}>
          <div className="editor-bar">
            <Badge>{initial.status}</Badge>
            <div>
              {canPublish && <button className="admin-btn secondary" type="submit">{isDraft ? "Save draft" : "Save changes"}</button>}
              {published && <button className="admin-btn secondary" type="button" onClick={() => setPreviewing(true)}>Preview listing</button>}
              <button className="admin-btn" type="submit" value="publish">{published ? "Save changes" : "Publish"}</button>
            </div>
          </div>
          <p role="status">{busy ? "Saving preview…" : restored && "Unsaved edits restored for this preview."}</p>
          {failure && <p className="mt-5 text-danger" tabIndex={-1} role="alert">Couldn’t save this preview. Your edits are still here. Try again.</p>}
          {Object.keys(errors).length > 0 && <p className="mt-5 text-danger" role="alert">Check the highlighted fields before saving.</p>}

          <section>
            <h2 className="admin-display">01 / The basics</h2>
            {field("title", "Workshop title", { placeholder: "Enter a clear title" })}
            <div className="editor-grid">
              {field("category", "Category", { choices: Object.values(categories).map(item => item.label), placeholder: "Select category" })}
              {field("organizer", "Organizer", { placeholder: "Select organizer",
                choices: organizers.filter(item => item.active || item.id === draft.organizer)
                  .map(item => ({ label: item.name + (item.active ? "" : " (inactive)"), value: item.id })) })}
            </div>
            <div className="editor-options">
              <details>
                <summary>Slug and search metadata</summary>
                {field("slug", "Slug", { placeholder: "Generated from the title" })}
                {initial.publishedBefore && <p>Published slugs stay fixed.</p>}
                {field("seoTitle", "Search title")}
                {field("seoDescription", "Search description", { type: "textarea" })}
              </details>
              <button className="text-link hover:underline" type="button" aria-haspopup="dialog" onClick={() => setAdding(true)}>Add organizer</button>
            </div>
          </section>

          <section>
            <h2 className="admin-display">02 / When &amp; where</h2>
            <div className="editor-grid">
              <div className="editor-date">
                {field("startDate", "Start date", { type: "date" })}
                {field("startTime", "Start time", { type: "time" })}
              </div>
              <div className="editor-date">
                {field("endDate", "End date", { type: "date" })}
                {field("endTime", "End time", { type: "time" })}
              </div>
              {field("format", "Format", { choices: Object.values(formats) })}
              {field("location", "City", { placeholder: draft.format === "Online" ? "Optional for online events" : "Tirana" })}
              {field("priceType", "Price", { choices: ["Free", "Paid", "Unknown"] })}
              <div className="editor-date">
                {field("deadline", "Application deadline", { type: "date" })}
                {field("deadlineTime", "Deadline time", { type: "time" })}
              </div>
              {draft.priceType === "Paid" && <>
                {field("amount", "Price amount", { type: "number" })}
                {field("currency", "Currency", { placeholder: "ALL" })}
              </>}
            </div>
            <details>
              <summary>Venue, time zone and event status</summary>
              <div className="editor-grid">
                {field("venue", "Venue")}
                {field("address", "Address")}
                {field("timezone", "Time zone", { placeholder: "Europe/Tirane" })}
                {field("event", "Event status", { choices: ["Cancelled", "Postponed"], placeholder: "Based on schedule" })}
              </div>
            </details>
          </section>

          <section>
            <h2 className="admin-display">03 / The experience</h2>
            <div className="editor-grid editor-registration">
              {field("url", "External registration URL", { type: "url", placeholder: "https://organizer.example/register" })}
              {field("registration", "Registration status", { choices: ["Open", "Not open", "Full", "Closed", "Unknown"] })}
            </div>
            {field("description", "Description", { type: "textarea", placeholder: "Describe the session, what participants will learn and any preparation needed." })}
            <details>
              <summary>Learning outcomes, requirements and more</summary>
              <div className="editor-grid">
                {field("outcomes", "Learning outcomes", { type: "textarea" })}
                {field("requirements", "Requirements", { type: "textarea" })}
                {field("activities", "Activities", { type: "textarea" })}
                {field("eligibility", "Eligibility", { type: "textarea" })}
                {field("level", "Experience level", { choices: ["All", "Beginner", "Intermediate", "Advanced"], placeholder: "Not specified" })}
                {field("languages", "Languages")}
                {field("certificate", "Certificate available", { choices: ["Yes", "No"], placeholder: "Not specified" })}
                {field("publicContact", "Public contact")}
              </div>
              {field("shortDescription", "Short description", { type: "textarea" })}
            </details>
          </section>

          <section>
            <h2 className="admin-display">04 / Workshop poster</h2>
            <ImagePicker kind="poster" value={draft.poster} onChange={poster => update({ poster })} />
            <ImagePicker kind="gallery" value={draft.images} onChange={images => update({ images })} />
            <label className="editor-feature">
              <input type="checkbox" checked={draft.featured} onChange={e => update({ featured: e.target.checked })} />
              Featured workshop
            </label>
          </section>

          <div className="editor-bar">
            <button className="admin-btn secondary" type="button" onClick={() => setPreviewing(true)}>Preview listing</button>
            <div>
              <Link className="admin-btn secondary" href={indexPath}>Cancel</Link>
              <button className="admin-btn" type="submit" value="publish">{published ? "Save changes" : "Publish workshop"}</button>
            </div>
          </div>
        </fieldset>
      </form>
      {adding && <OrganizerEditor onClose={() => setAdding(false)} onSaved={item => update({ organizer: item.id })} />}
      {previewing && <ListingPreview item={draft} onClose={() => setPreviewing(false)} />}
    </>
  );
}
