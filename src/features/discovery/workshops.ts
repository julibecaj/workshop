export const categories = {
  technology: { label: "Technology", color: "bg-blueprint-violet", accent: "text-blueprint-violet" },
  design: { label: "Design", color: "bg-blueprint-lime", accent: "text-blueprint-lime" },
  art: { label: "Art", color: "bg-blueprint-cyan", accent: "text-blueprint-cyan" },
  business: { label: "Business", color: "bg-blueprint-yellow", accent: "text-blueprint-yellow" },
  education: { label: "Education", color: "bg-blueprint-coral", accent: "text-blueprint-coral" },
} as const;

export const locations = { tirana: "Tirana", durres: "Durrës", shkoder: "Shkodër", online: "Online" } as const;
export const formats = { "in-person": "In person", online: "Online", hybrid: "Hybrid" } as const;
export const organizers = {
  "cursor-circle": "Cursor Circle Studio",
  "paper-orbit": "Paper Orbit Collective",
  "frame-field": "Frame & Field Lab",
  "small-spark": "Small Spark Assembly",
  "open-margin": "Open Margin Studio",
} as const;

type Availability = "open" | "closed" | "full" | "not-yet-open" | "unknown";

export type Workshop = {
  slug: string;
  title: string;
  organizer: keyof typeof organizers;
  category: keyof typeof categories;
  location: keyof typeof locations;
  format: keyof typeof formats;
  date: string;
  published: string;
  price: number;
  poster: readonly [string, string];
  topics: string;
  availability?: Availability;
  deadline?: string;
};

// Fictional editorial fixtures; the snapshot date is fixed so tests and sharing are reproducible.
export const fixtureToday = "2026-12-13";

const numberFormat = new Intl.NumberFormat("en");

export function formatPrice(price: number) {
  return price === 0 ? "Free" : `${numberFormat.format(price)} ALL`;
}

export const workshops = [
  { slug: "creative-coding-lab", title: "Creative coding lab", organizer: "cursor-circle", category: "technology", location: "tirana", format: "in-person", date: "2026-12-20", published: "2026-12-02", price: 0, poster: ["CODE.", "CREATE."], topics: "code animation generative art", availability: "open", deadline: "2026-12-16" },
  { slug: "print-and-experiment", title: "Print and experiment", organizer: "paper-orbit", category: "design", location: "durres", format: "in-person", date: "2026-12-21", published: "2026-11-28", price: 1500, poster: ["PRINT.", "REPEAT."], topics: "printmaking risograph colour", availability: "full" },
  { slug: "visual-storytelling", title: "Visual storytelling", organizer: "frame-field", category: "art", location: "tirana", format: "hybrid", date: "2026-12-22", published: "2026-12-06", price: 0, poster: ["NEW", "PERSPECTIVES."], topics: "visual narrative photography story", availability: "open", deadline: "2026-12-14" },
  { slug: "from-idea-to-action", title: "From idea to action", organizer: "small-spark", category: "business", location: "online", format: "online", date: "2026-12-28", published: "2026-12-03", price: 2500, poster: ["START", "SOMETHING."], topics: "planning ideas business model", availability: "closed" },
  { slug: "learning-through-making", title: "Learning through making", organizer: "open-margin", category: "education", location: "shkoder", format: "in-person", date: "2027-01-03", published: "2026-11-26", price: 0, poster: ["THINK.", "TOGETHER."], topics: "learning teaching collaboration", availability: "open", deadline: "2026-12-24" },
  { slug: "design-for-everyday-life", title: "Design for everyday life", organizer: "paper-orbit", category: "design", location: "tirana", format: "hybrid", date: "2027-01-05", published: "2026-12-04", price: 1200, poster: ["SHAPE", "TOMORROW."], topics: "research design everyday objects" },
  { slug: "data-as-a-story", title: "Data as a story", organizer: "cursor-circle", category: "technology", location: "online", format: "online", date: "2027-01-07", published: "2026-12-08", price: 0, poster: ["DATA.", "STORY."], topics: "data visualisation charts" },
  { slug: "record-the-city", title: "Record the city", organizer: "frame-field", category: "art", location: "durres", format: "in-person", date: "2027-01-08", published: "2026-12-10", price: 1800, poster: ["LISTEN.", "RECORD."], topics: "sound audio field recording" },
  { slug: "a-budget-for-makers", title: "A budget for makers", organizer: "small-spark", category: "business", location: "online", format: "online", date: "2027-01-10", published: "2026-12-07", price: 0, poster: ["MAKE.", "PLAN."], topics: "budget planning finance" },
  { slug: "teach-with-maps", title: "Teach with maps", organizer: "open-margin", category: "education", location: "shkoder", format: "hybrid", date: "2027-01-12", published: "2026-12-01", price: 0, poster: ["MAP.", "LEARN."], topics: "maps teaching geography" },
  { slug: "type-and-layout", title: "Type and layout", organizer: "paper-orbit", category: "design", location: "tirana", format: "in-person", date: "2027-01-13", published: "2026-12-11", price: 2000, poster: ["TYPE.", "LAYOUT."], topics: "typography grids publishing", availability: "not-yet-open" },
  { slug: "make-a-small-web", title: "Make a small web", organizer: "cursor-circle", category: "technology", location: "online", format: "online", date: "2027-01-15", published: "2026-12-09", price: 0, poster: ["BUILD.", "SHARE."], topics: "html css websites", availability: "unknown" },
  { slug: "draw-with-light", title: "Draw with light", organizer: "frame-field", category: "art", location: "shkoder", format: "in-person", date: "2027-01-16", published: "2026-12-12", price: 1600, poster: ["LIGHT.", "DRAW."], topics: "photography exposure drawing" },
  { slug: "curiosity-club", title: "Curiosity club", organizer: "open-margin", category: "education", location: "tirana", format: "in-person", date: "2027-01-18", published: "2026-12-05", price: 0, poster: ["ASK.", "TRY."], topics: "inquiry experiment community" },
] as const satisfies readonly Workshop[];

export const featuredWorkshops = workshops.slice(0, 3);
