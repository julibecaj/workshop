import { categories, formats, locations, organizers, workshops, type Workshop } from "@/features/discovery/workshops";
import { details, organizerDescriptions } from "@/features/discovery/workshop-details";

export type Media = { file: File; alt: string };
export type Publication = "Draft" | "Published" | "Unpublished" | "Archived";
export type Organizer = {
  id: string;
  name: string;
  active: boolean;
  website: string;
  description: string;
  email: string;
  social: string;
  location: string;
  logo: Media[];
  internal: { name: string; email: string; phone: string; notes: string };
};
export type User = {
  id: string;
  name: string;
  email: string;
  joined: string;
  role: "Member" | "Admin";
  status: "Active" | "Suspended";
};

export type Listing = {
  id: string;
  title: string;
  slug: string;
  category: string;
  organizer: string;
  shortDescription: string;
  description: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  timezone: string;
  deadline: string;
  deadlineTime: string;
  format: string;
  location: string;
  venue: string;
  address: string;
  priceType: string;
  amount: string;
  currency: string;
  registration: string;
  url: string;
  event: string;
  activities: string;
  outcomes: string;
  requirements: string;
  eligibility: string;
  level: string;
  languages: string;
  certificate: string;
  publicContact: string;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  status: Publication;
  publishedBefore: boolean;
  poster: Media[];
  images: Media[];
};

export const blankListing: Listing = {
  id: "", title: "", slug: "", category: "", organizer: "", description: "", shortDescription: "",
  startDate: "", startTime: "", endDate: "", endTime: "", deadline: "", deadlineTime: "", timezone: "Europe/Tirane",
  format: "In person", location: "", venue: "", address: "", priceType: "Free", amount: "", currency: "ALL",
  registration: "Unknown", url: "", event: "", activities: "", outcomes: "", requirements: "", eligibility: "",
  level: "", languages: "", certificate: "", publicContact: "", seoTitle: "", seoDescription: "",
  featured: false, status: "Draft", publishedBefore: false, poster: [], images: [],
};

export function slugify(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function isHttps(value: string) {
  if (!/^https:\/\/[^/\\]/i.test(value) || /[\s\\]/.test(value)) return false;
  const url = URL.parse(value);
  return !!url && url.protocol === "https:" && !url.username && !url.password && url.hostname.includes(".");
}

// Independent snapshots of fictional public fixtures. Preview mutations never change public content.
export const sampleOrganizers: Organizer[] = Object.entries(organizers).map(([id, name]) => ({
  id, name, active: true, website: "https://" + id + ".example",
  description: organizerDescriptions[id as keyof typeof organizers],
  email: "hello@" + id + ".example", social: "", location: "", logo: [],
  internal: { name: "", email: "", phone: "", notes: "Sample record for editorial review." },
}));

export const sampleWorkshops: Listing[] = workshops.map((item, index) => {
  const data = details[item.slug];
  const workshop: Workshop = item;
  const [startTime, endTime] = data.time.split("–");
  const status: Publication = index === 1 || index === 8 ? "Draft" :
    index === 5 ? "Archived" : index === 7 ? "Unpublished" : "Published";
  return {
    ...blankListing, id: item.slug, slug: item.slug, title: item.title, organizer: item.organizer,
    status, publishedBefore: status !== "Draft", category: categories[item.category].label,
    description: data.description, requirements: data.requirements, outcomes: data.outcomes.join("\n"),
    startDate: item.date, endDate: item.date, startTime, endTime, deadline: workshop.deadline ?? "",
    location: item.location === "online" ? "" : locations[item.location], format: formats[item.format],
    priceType: item.price ? "Paid" : "Free", amount: item.price ? String(item.price) : "",
    registration: { open: "Open", full: "Full", closed: "Closed", "not-yet-open": "Not open", unknown: "Unknown" }[workshop.availability ?? "unknown"],
    url: "applicationUrl" in data ? data.applicationUrl : "",
  };
});

export const sampleUsers: User[] = ["Jamie Doe", "Alex Lee", "Sam Kim", "Pat Rivera"].map((name, i) => ({
  id: slugify(name), name, email: slugify(name) + "@example.com", joined: "2026-11-0" + (i + 1),
  role: i === 3 ? "Admin" : "Member", status: i === 2 ? "Suspended" : "Active",
}));

type Ticket = { id: string; date: string; body: string };
export type Message = Ticket & {
  kind: "message"; name: string; email: string; topic: string; subject: string;
  status: "New" | "Read" | "Resolved";
};
export type Report = Ticket & {
  kind: "report"; workshopId: string; reason: string;
  status: "New" | "Reviewing" | "Resolved" | "Dismissed";
};

export const sampleMessages: Message[] = [
  { id: "m1", kind: "message", name: "Alex Lee", email: "alex@example.com", subject: "Accessible venues", topic: "General",
    body: "Where can I check step-free access for a session in Tirana?", status: "New", date: "2026-12-13" },
  { id: "m2", kind: "message", name: "Kai Park", email: "kai@example.com", subject: "Community workshops", topic: "Partnership",
    body: "Our studio would like to share its next series of workshops. How do we get in touch?", status: "Read", date: "2026-12-12" },
  { id: "m3", kind: "message", name: "Jamie Doe", email: "jamie@example.com", subject: "Saved list on mobile", topic: "Technical",
    body: "I can’t find my saved list after switching devices. Can you help?", status: "Resolved", date: "2026-12-11" },
];

export const sampleReports: Report[] = [
  { id: "r1", kind: "report", workshopId: "creative-coding-lab", reason: "Broken application link",
    body: "The organizer’s application page no longer opens.", status: "New", date: "2026-12-13" },
  { id: "r2", kind: "report", workshopId: "visual-storytelling", reason: "Incorrect date or location",
    body: "The poster lists another date. Please confirm with the venue.", status: "Reviewing", date: "2026-12-12" },
  { id: "r3", kind: "report", workshopId: "print-and-experiment", reason: "Incorrect pricing",
    body: "Please check whether the materials are included.", status: "Resolved", date: "2026-12-10" },
];
