"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useSaved } from "@/features/discovery/saved-preview";
import { WorkshopCard } from "@/features/discovery/workshop-card";
import { workshops } from "@/features/discovery/workshops";
import { details, registration } from "@/features/discovery/workshop-details";
import { MemberHeading } from "./member-heading";

const bySlug = new Map<string, (typeof workshops)[number]>(workshops.map(item => [item.slug, item]));

export function SavedCards({ slugs, remove }: { slugs: readonly string[]; remove?: (slug: string, index: number) => void }) {
  return (
    <ul className="member-cards">
      {slugs.map((slug, index) => {
        const item = bySlug.get(slug);
        return (
          <li key={slug}>
            {item ? (
              <WorkshopCard workshop={item} memberStatus={registration(item, details[item.slug]).status} />
            ) : <p className="bg-surface p-6">Workshop unavailable</p>}
            {remove && <button data-remove-saved onClick={() => remove(slug, index)}
              aria-label={`Remove from saved: ${item?.title ?? "Unavailable workshop"}`}>Remove from saved</button>}
          </li>
        );
      })}
    </ul>
  );
}

export function Saved() {
  const { slugs, toggle } = useSaved();
  const [sort, setSort] = useState("recent");
  const [message, setMessage] = useState("");
  const collection = useRef<HTMLDivElement>(null);
  const emptyAction = useRef<HTMLAnchorElement>(null);
  const removedIndex = useRef<number | null>(null);
  const ordered = sort === "recent" ? slugs : [...slugs].sort((a, b) =>
    (bySlug.get(a)?.date ?? "9999").localeCompare(bySlug.get(b)?.date ?? "9999"));

  useLayoutEffect(() => {
    const index = removedIndex.current;
    if (index === null) return;
    removedIndex.current = null;
    const buttons = collection.current?.querySelectorAll<HTMLButtonElement>("button[data-remove-saved]");
    if (buttons?.length) buttons[Math.min(index, buttons.length - 1)].focus();
    else emptyAction.current?.focus();
  }, [slugs]);

  function remove(slug: string, index: number) {
    removedIndex.current = index;
    toggle(slug);
    setMessage((bySlug.get(slug)?.title ?? "Workshop") + " removed from saved.");
  }

  return (
    <div ref={collection} className="member-saved">
      <p className="sr-only" role="status">{message}</p>
      {ordered.length ? <>
        <MemberHeading title="Saved for later." intro="Your shortlist of things worth showing up for."
          mobileIntro="Your next ideas, all in one place." />
        <div className="member-sort">
          <p>{String(ordered.length).padStart(2, "0")} {ordered.length === 1 ? "workshop" : "workshops"}</p>
          <select aria-label="Sort saved workshops" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="recent">Recently saved</option>
            <option value="date">Upcoming first</option>
          </select>
        </div>
        <h2 className="sr-only">Saved workshops</h2>
        <SavedCards slugs={ordered} remove={remove} />
        <aside className="member-note">
          <h2 className="public-display">Saving is just the start.</h2>
          <p>A saved workshop is not a registration. Apply on the organizer’s website to take part.</p>
        </aside>
        <Link className="public-text-link" href="/workshops">Keep exploring workshops <ArrowUpRight aria-hidden="true" /></Link>
      </> : <>
        <MemberHeading title="Your next idea lives here." />
        <section className="member-empty">
          <div aria-hidden="true">
            <svg viewBox="0 0 5 2" className="text-blueprint-lime">
              <path fill="currentColor" d="M0 0h1v1H0zM1 1h1v1H1zM2 0h1v1H2zM3 1h1v1H3zM4 0h1v1H4z" />
            </svg>
            <p className="public-eyebrow">[ Open to what’s next ]</p>
          </div>
          <div>
            <h2 className="public-display">Nothing saved. Yet.</h2>
            <p>When a workshop catches your eye, save it.<br />You’ll find it here whenever you’re ready.</p>
            <Link ref={emptyAction} className="public-action" href="/workshops">Find your first workshop <ArrowUpRight aria-hidden="true" /></Link>
            <p>Saving keeps an idea close. Registration happens directly with the workshop organizer.</p>
          </div>
        </section>
      </>}
    </div>
  );
}
