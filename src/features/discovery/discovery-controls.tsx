"use client";

import { startTransition, useEffect, useId, useOptimistic, useRef, useState, type FormEvent } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { openDialog } from "@/components/ui/dialog";
import { useMobileDialog } from "@/components/ui/use-mobile-dialog";
import { discoveryHref, filterKeys, filterLabel, filterOptions, pageSize, sortOptions, type DiscoverySearch, type FilterKey, type FilterValues } from "./discovery-search";

function toggleFilter(filters: FilterValues, key: FilterKey, value: string) {
  const values = filters[key];
  return { ...filters, [key]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value] };
}

function FilterChoice({ facet, selected, onToggle, inSheet = false }: {
  facet: FilterKey;
  selected: string[];
  onToggle: (value: string) => void;
  inSheet?: boolean;
}) {
  const { label, empty, options } = filterOptions[facet];
  const value = selected.length === 1 ? filterLabel(facet, selected[0]) : selected.length || empty;

  return (
    <details className="discovery-facet" name={inSheet ? undefined : "explore-facets"}
      onKeyDown={event => {
        if (inSheet || event.key !== "Escape" || !event.currentTarget.open) return;
        event.currentTarget.open = false;
        event.currentTarget.querySelector("summary")?.focus();
      }}
      onBlur={event => {
        if (!inSheet && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false;
        }
      }}>
      <summary className="public-field">
        {inSheet && <span aria-hidden="true" className="discovery-facet-label">{label}</span>}
        <span className="discovery-facet-value">
          <span className={inSheet ? "sr-only" : undefined}>{label}: </span>{value}
        </span>
        <ChevronDown aria-hidden="true" size={16} className="discovery-facet-chevron" />
      </summary>
      <fieldset>
        <legend className="sr-only">{label}</legend>
        {Object.entries(options).map(([value, name]) => (
          <label key={value}><input type="checkbox" checked={selected.includes(value)} onChange={() => onToggle(value)} />{name}</label>
        ))}
      </fieldset>
    </details>
  );
}

export function DiscoveryControls({ search, count }: { search: DiscoverySearch; count: number }) {
  const router = useRouter();
  const query = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const filterDialog = useMobileDialog();
  const filterHeading = useId();
  const filterId = useId();
  const [filters, setFilters] = useOptimistic(search.filters);
  const [draft, setDraft] = useState(search.filters);
  const selectedCount = filterKeys.reduce((total, key) => total + filters[key].length, 0);

  useEffect(() => {
    if (query.current && document.activeElement !== query.current) query.current.value = search.query;
  }, [search.query]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function navigate(change: Partial<DiscoverySearch> = {}, replace = false) {
    if (timer.current) clearTimeout(timer.current);
    const value = query.current?.value.trim().slice(0, 100) ?? search.query;
    const href = discoveryHref({ ...search, filters, query: value, limit: pageSize, ...change });
    startTransition(() => {
      if (change.filters) setFilters(change.filters);
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    });
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate();
  }

  function reset() {
    if (timer.current) clearTimeout(timer.current);
    if (query.current) query.current.value = "";
    router.push("/workshops", { scroll: false });
  }

  return (
    <div className="explore-controls">
      <form action="/workshops" role="search" className="explore-search" onSubmit={submitSearch}>
        <label className="explore-search-label">
          <span>Search workshops</span>
          <input
            ref={query}
            className="public-field explore-search-field"
            type="search"
            name="q"
            placeholder="Topic, skill or organizer"
            defaultValue={search.query}
            maxLength={100}
            onChange={() => {
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => navigate({}, true), 300);
            }}
          />
        </label>
        <Button type="submit" className="public-action explore-search-submit">Search workshops</Button>
      </form>
      <div className="explore-facets">
        {filterKeys.map((facet) => (
          <FilterChoice key={facet} facet={facet} selected={filters[facet]}
            onToggle={(value) => navigate({ filters: toggleFilter(filters, facet, value) })} />
        ))}
      </div>
      <div className="explore-results-bar">
        <p role="status">{count} {count === 1 ? "workshop" : "workshops"}</p>
        <button type="button" className="public-field explore-filters-trigger" aria-haspopup="dialog" aria-controls={filterId}
          onClick={event => { setDraft(filters); openDialog(event.currentTarget, filterDialog.current); }}>
          Filters{selectedCount > 0 && ` (${selectedCount})`}
          <SlidersHorizontal aria-hidden="true" size={16} className="explore-filter-trigger-icon" />
        </button>
        <label className="explore-sort">
          <span className="sr-only">Sort workshops</span>
          <select className="public-field explore-sort-select" value={search.sort}
            onChange={(event) => navigate({ sort: event.target.value as DiscoverySearch["sort"] })}>
            {Object.entries(sortOptions).filter(([key]) => key !== "relevance" || search.query).map(([key, name]) => (
              <option key={key} value={key}>{name}</option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" size={16} className="explore-sort-icon" />
        </label>
      </div>
      {selectedCount > 0 && (
        <div className="explore-active-filters" role="group" aria-label="Active filters">
          {filterKeys.flatMap((key) => filters[key].map((value) => (
            <button key={key + value} type="button" aria-label={`Remove ${filterLabel(key, value)}`}
              onClick={event => {
                const button = event.currentTarget;
                const neighbor = button.nextElementSibling instanceof HTMLButtonElement
                  ? button.nextElementSibling : button.previousElementSibling;
                (neighbor instanceof HTMLButtonElement ? neighbor : query.current)?.focus();
                navigate({ filters: toggleFilter(filters, key, value) });
              }}>
              {filterLabel(key, value)} <span aria-hidden="true">×</span>
            </button>
          )))}
          <Link href="/workshops" className="public-text-link" onNavigate={event => {
            event.preventDefault();
            query.current?.focus();
            reset();
          }}>Clear filters</Link>
        </div>
      )}
      <dialog ref={filterDialog} id={filterId} className="explore-filter-sheet" aria-labelledby={filterHeading}>
        <div className="explore-filter-heading">
          <h2 className="public-display text-display-sm" id={filterHeading}>Refine your search</h2>
          <button type="button" className="public-text-link" onClick={() => filterDialog.current?.close()}>Close</button>
        </div>
        <div className="explore-filter-fields">
          {filterKeys.map((facet) => (
            <FilterChoice key={facet} facet={facet} selected={draft[facet]} inSheet
              onToggle={(value) => setDraft((current) => toggleFilter(current, facet, value))} />
          ))}
        </div>
        <div className="explore-filter-actions">
          <Button className="public-action" onClick={() => { navigate({ filters: draft }); filterDialog.current?.close(); }}>Apply filters</Button>
          <button type="button" className="public-text-link" onClick={() => { reset(); filterDialog.current?.close(); }}>Reset filters</button>
        </div>
      </dialog>
    </div>
  );
}
