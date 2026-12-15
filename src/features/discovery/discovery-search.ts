import { categories, fixtureToday, formats, locations, organizers, type Workshop } from "./workshops";

export const filterOptions = {
  category: { label: "Category", empty: "All categories", options: Object.fromEntries(Object.entries(categories).map(([key, { label }]) => [key, label])) },
  location: { label: "Location", empty: "All locations", options: locations },
  price: { label: "Price", empty: "Any price", options: { free: "Free", paid: "Paid" } },
  format: { label: "Format", empty: "Any format", options: formats },
  date: { label: "Dates", empty: "Any date", options: { week: "Next 7 days", month: "Next 30 days" } },
} as const;

export const sortOptions = {
  upcoming: "Soonest first",
  recent: "Recently added",
  deadline: "Closing soon",
  relevance: "Most relevant",
} as const;

export type FilterKey = keyof typeof filterOptions;
export type FilterValues = Record<FilterKey, string[]>;
export const filterKeys = Object.keys(filterOptions) as FilterKey[];
type SortKey = keyof typeof sortOptions;
export const pageSize = 12;

export type DiscoverySearch = {
  query: string;
  filters: FilterValues;
  sort: SortKey;
  limit: number;
};

export function filterLabel(key: FilterKey, value: string) {
  const options: Readonly<Record<string, string>> = filterOptions[key].options;
  return options[value];
}

function emptyFilters(): FilterValues {
  return { category: [], location: [], price: [], format: [], date: [] };
}

type RawParams = Record<string, string | string[] | undefined>;

export function readDiscoverySearch(params: RawParams): DiscoverySearch {
  const query = single(params.q).trim().slice(0, 100);
  const filters = emptyFilters();
  for (const key of filterKeys) {
    const raw = params[key];
    filters[key] = Array.from(new Set(Array.isArray(raw) ? raw : raw ? [raw] : []))
      .filter((value) => Object.hasOwn(filterOptions[key].options, value));
  }
  const sort = single(params.sort);
  const validSort = Object.hasOwn(sortOptions, sort) && (sort !== "relevance" || query !== "");
  const limit = Math.min(120, Math.max(pageSize, Number.parseInt(single(params.limit), 10) || pageSize));
  return { query, filters, sort: validSort ? sort as SortKey : "upcoming", limit };
}

function single(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export function discoveryHref({ query, filters, sort, limit }: DiscoverySearch) {
  const queryString = new URLSearchParams();
  if (query) queryString.set("q", query);
  for (const key of filterKeys) {
    for (const value of filters[key]) queryString.append(key, value);
  }
  if (sort !== "upcoming" && (sort !== "relevance" || query)) queryString.set("sort", sort);
  if (limit > pageSize) queryString.set("limit", String(limit));
  return queryString.size ? `/workshops?${queryString}` : "/workshops";
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function score(workshop: Workshop, terms: string[]) {
  const title = normalize(workshop.title);
  const organizer = normalize(organizers[workshop.organizer]);
  const description = normalize(`${workshop.topics} ${categories[workshop.category].label} ${locations[workshop.location]}`);
  let points = 0;
  for (const term of terms) {
    if (title.includes(term)) points += 3;
    else if (organizer.includes(term)) points += 2;
    else if (description.includes(term)) points += 1;
    else return -1;
  }
  return points;
}

function matches(workshop: Workshop, filters: FilterValues) {
  const days = (Date.parse(workshop.date) - Date.parse(fixtureToday)) / 86_400_000;
  const values: Record<FilterKey, string[]> = {
    category: [workshop.category],
    location: [workshop.location],
    price: [workshop.price === 0 ? "free" : "paid"],
    format: [workshop.format],
    date: days <= 7 ? ["week", "month"] : days <= 30 ? ["month"] : [],
  };
  return filterKeys.every((key) => !filters[key].length || filters[key].some((value) => values[key].includes(value)));
}

export function activeDeadline(workshop: Workshop) {
  return workshop.availability === "open" && workshop.deadline && workshop.deadline >= fixtureToday
    ? workshop.deadline
    : null;
}

export function searchWorkshops(workshops: readonly Workshop[], { query, filters, sort }: DiscoverySearch) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const results = workshops.filter((item) => item.date >= fixtureToday && matches(item, filters))
    .map((item) => ({ item, score: score(item, terms) })).filter((entry) => entry.score >= 0);
  results.sort((a, b) => {
    const start = a.item.date.localeCompare(b.item.date);
    const byId = a.item.slug.localeCompare(b.item.slug);
    if (sort === "recent") return b.item.published.localeCompare(a.item.published) || byId;
    if (sort === "deadline") {
      return (activeDeadline(a.item) ?? "9999").localeCompare(activeDeadline(b.item) ?? "9999") || byId;
    }
    if (sort === "relevance") return b.score - a.score || byId;
    return start || byId;
  });
  return results.map(({ item }) => item);
}
