import { fixtureToday, workshops, type Workshop } from "./workshops";

type Listing = (typeof workshops)[number];
type Details = {
  time: string;
  description: string;
  outcomes: [string, string, string];
  requirements: string;
  applicationUrl?: `https://${string}.example/${string}`;
};

// Only public, fictional listings belong in this snapshot. Keep long copy out of the card data.
export const details = {
  "creative-coding-lab": {
    time: "10:00–16:00",
    description: "Turn code into a creative tool. Explore shape, colour and motion through hands-on experiments, then make a small interactive project. Learn together, share your process and leave with something you made.",
    outcomes: ["Build your first interactive sketches", "Experiment with visual systems", "Share a project and learn from the group"],
    requirements: "Beginner friendly. Bring a laptop and your curiosity. Ask the organizer about software, access needs and venue facilities.",
    applicationUrl: "https://cursor-circle.example/creative-coding-lab",
  },
  "print-and-experiment": {
    time: "13:00–17:00",
    description: "Explore risograph printing with two inks and a stack of paper. Make a run of posters and exchange prints with the group.",
    outcomes: ["Separate a drawing into colour layers", "Align a second pass through the printer", "Make a small edition of prints"],
    requirements: "Bring a simple drawing or make one in the studio. Paper and ink are provided.",
  },
  "visual-storytelling": {
    time: "15:00–18:00",
    description: "Tell a story in five photographs. Follow a subject through a familiar place, then edit the sequence together in the studio or online.",
    outcomes: ["Plan a sequence of images", "Use framing to direct attention", "Edit a short photo essay"],
    requirements: "Bring a camera or phone and five photos you have permission to share.",
    applicationUrl: "https://frame-field.example/visual-storytelling",
  },
  "from-idea-to-action": {
    time: "17:00–19:00",
    description: "Work through an early business idea with other makers. Map the people it serves and choose a first experiment you can run in a week.",
    outcomes: ["Identify a potential customer", "Sketch a business model", "Plan a low-cost experiment"],
    requirements: "Join from a computer with a microphone. Bring one idea to discuss.",
  },
  "learning-through-making": {
    time: "09:30–12:30",
    description: "Build a classroom activity out of everyday materials. Try it with a partner and adapt it for learners with different needs.",
    outcomes: ["Turn a learning goal into a task", "Facilitate a paired activity", "Adapt a lesson using feedback"],
    requirements: "Bring a teaching question. The studio supplies the materials.",
    applicationUrl: "https://open-margin.example/learning-through-making",
  },
  "design-for-everyday-life": {
    time: "14:00–17:00",
    description: "Choose an everyday object that frustrates you. Observe how someone uses it, then prototype a small change with paper and tape.",
    outcomes: ["Document a design problem", "Sketch alternative solutions", "Test a paper prototype"],
    requirements: "Have an everyday object, paper, scissors and tape to hand.",
  },
  "data-as-a-story": {
    time: "18:00–20:00",
    description: "Use a small dataset to answer one question visually. Compare chart types and write a caption that explains the result.",
    outcomes: ["Find a pattern in a table", "Choose a chart type", "Write a clear chart caption"],
    requirements: "Join with a spreadsheet application. Sample data is provided.",
  },
  "record-the-city": {
    time: "10:00–13:00",
    description: "Listen to the city on a guided sound walk in Durrës. Layer your recordings into a short portrait of the route.",
    outcomes: ["Recognize layers of ambient sound", "Record clean audio outdoors", "Edit a sound postcard"],
    requirements: "Bring headphones, a recording device or phone and comfortable shoes.",
  },
  "a-budget-for-makers": {
    time: "16:00–18:00",
    description: "Price a small creative project from the first sketch through delivery. Practise adjusting the budget when costs change.",
    outcomes: ["Estimate materials and labour", "Plan for unexpected costs", "Prepare a simple project budget"],
    requirements: "Bring a calculator or spreadsheet. Use the fictional brief supplied in class.",
  },
  "teach-with-maps": {
    time: "11:00–14:00",
    description: "Use a map of Shkodër as a starting point for a classroom investigation. Compare routes and build a place-based lesson.",
    outcomes: ["Read a map critically", "Develop a geography prompt", "Design a group mapping activity"],
    requirements: "Bring paper and coloured pencils. Online participants receive a printable map.",
  },
  "type-and-layout": {
    time: "10:00–15:00",
    description: "Set a short text as a two-page spread. Compare grids, type sizes and spacing with the group before printing a proof.",
    outcomes: ["Build a page grid", "Establish a type hierarchy", "Refine a printed spread"],
    requirements: "Bring a laptop with your preferred page layout software.",
  },
  "make-a-small-web": {
    time: "17:30–20:00",
    description: "Make a single web page about a favourite place. Start with a plain text file and add structure and colour in the browser.",
    outcomes: ["Write semantic HTML", "Style a page with CSS", "Check the layout on a phone"],
    requirements: "A browser and a text editor are enough. No coding experience required.",
  },
  "draw-with-light": {
    time: "18:00–21:00",
    description: "Use a long exposure to trace shapes in a dark studio. Work in pairs to build a light drawing one gesture at a time.",
    outcomes: ["Adjust exposure time", "Plan a movement sequence", "Photograph a light drawing"],
    requirements: "Bring a camera with manual exposure controls. Tripods are supplied.",
  },
  "curiosity-club": {
    time: "11:00–13:00",
    description: "Start with a question from your neighbourhood. Design a small investigation and share a plan for exploring it with others.",
    outcomes: ["Frame an open question", "Plan a simple observation", "Present a community investigation"],
    requirements: "Bring a notebook and a question you would like to explore.",
  },
} satisfies Record<Listing["slug"], Details>;

export const organizerDescriptions = {
  "cursor-circle": "Independent workshops in creative coding and digital art.",
  "paper-orbit": "A collective of designers, printmakers and independent publishers.",
  "frame-field": "A studio for photography, field recording and visual stories.",
  "small-spark": "Practical business workshops for independent makers.",
  "open-margin": "A community of educators exploring hands-on learning.",
} satisfies Record<Workshop["organizer"], string>;

export function registration(workshop: Workshop, { applicationUrl }: Details) {
  if (workshop.date < fixtureToday) return { status: "Workshop ended" };
  if (workshop.availability !== "open") {
    return { status: {
      full: "Workshop full",
      closed: "Applications closed",
      "not-yet-open": "Applications not yet open",
      unknown: "Availability unknown",
    }[workshop.availability ?? "unknown"] };
  }
  if (workshop.deadline && workshop.deadline < fixtureToday) return { status: "Deadline passed" };

  // Only allow the matching reserved example host for these preview fixtures.
  const url = applicationUrl && URL.parse(applicationUrl);
  if (!url || url.origin !== `https://${workshop.organizer}.example` || url.username || url.password) {
    return { status: "Application link unavailable" };
  }
  return { status: "Applications open", href: url.href };
}

export function relatedWorkshops(current: Workshop) {
  function score(other: Workshop) {
    return (other.category === current.category ? 50 : 0)
      + (other.location === current.location ? 20 : 0)
      + (other.organizer === current.organizer ? 20 : 0)
      + (other.format === current.format ? 10 : 0);
  }
  return workshops.filter(item => item.slug !== current.slug && item.date >= fixtureToday && score(item) > 0)
    .sort((a, b) => score(b) - score(a) || a.date.localeCompare(b.date))
    .slice(0, 3);
}
