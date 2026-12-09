import { z } from "zod";
import { safeUrlString } from "./url";

const aboutJourneyItem = z.object({ title: z.string().min(1), body: z.string().min(1) });
const aboutPillar = z.object({ title: z.string().min(1), description: z.string().min(1), tag: z.string().min(1), icon: z.enum(["Code2", "BrainCircuit", "Compass"]), stack: z.array(z.string().min(1)) });
const aboutTimelineItem = z.object({ title: z.string().min(1), description: z.string().min(1), year: z.string(), category: z.string(), deliverables: z.array(z.string()) });

// Guard JSON parsing so malformed config returns a validation issue instead
// of throwing a raw SyntaxError out of the schema.
function jsonArray(value: z.ZodTypeAny, message: string) {
  return z.string().refine((input) => {
    try {
      return z.array(value).safeParse(JSON.parse(input)).success;
    } catch {
      return false;
    }
  }, message);
}

export const siteSettingsSchema = z.object({
  // Social & Contact
  email: z.string().email("Email tidak valid"),
  linkedinUrl: safeUrlString,
  githubUrl: safeUrlString,
  instagramUrl: safeUrlString,
  threadsUrl: safeUrlString,
  // Resume / CV
  resumeUrl: safeUrlString,
  // Admin profile
  adminName: z.string().min(1),
  adminRole: z.string().min(1),
  adminAvatarUrl: safeUrlString,
  // About
  aboutName: z.string().min(1),
  aboutRole: z.string().min(1),
  aboutLocation: z.string().min(1),
  aboutFocus: z.string().min(1),
  aboutIntro: z.string().min(1),
  aboutDiscipline: z.string().min(1),
  aboutPhilosophy: z.string().min(1),
  aboutRuntime: z.string().min(1),
  aboutJourney: jsonArray(aboutJourneyItem, "Journey JSON tidak valid"),
  aboutPillars: jsonArray(aboutPillar, "Pillars JSON tidak valid"),
  aboutTimeline: jsonArray(aboutTimelineItem, "Timeline JSON tidak valid"),
  aboutQuote: z.string().min(1),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;

const journey = JSON.stringify([
  { title: "How it started", body: "My path into software did not begin with polished templates or the newest framework. It began with taking things apart tracing how a small program talks to hardware, how a request moves through a network, and why a system behaves the way it does. That habit still shapes how I build today: understand the machinery first, then decide what belongs on top of it." },
  { title: "How I work today", body: "These days I work where interfaces meet infrastructure. I build interfaces that stay predictable under real use, APIs and data layers that remain understandable as they grow, and small experiments that answer a specific question. I care less about clever abstraction and more about software that is easy to read, quick to reason about, and genuinely useful to the person using it." },
]);
const pillars = JSON.stringify([
  { title: "Software Engineer", description: "Designing and shipping reliable applications with clean interfaces, typed APIs, and maintainable code.", tag: "DEV // SOFTWARE", icon: "Code2", stack: ["TypeScript", "Next.js", "PostgreSQL"] },
  { title: "Artificial Intelligence", description: "Building practical intelligence with data pipelines, model integration, and evaluation grounded in real use cases.", tag: "AI // APPLIED", icon: "BrainCircuit", stack: ["Python", "LLM APIs", "Evaluation"] },
  { title: "Exploration", description: "Testing ideas across automation, hardware, and interfaces through small prototypes and measurable experiments.", tag: "LAB // EXPLORE", icon: "Compass", stack: ["ESP32", "Prototyping", "Tooling"] },
]);
const timeline = JSON.stringify([
  { title: "Learning the fundamentals", description: "Started with algorithms, networking, and the habit of asking how systems really work.", year: "2018 to 2020", category: "Academic", deliverables: ["Foundations of algorithms", "First systems experiments"] },
  { title: "Building full-stack products", description: "Moved from isolated experiments to applications with real interfaces, APIs, and persistent data.", year: "2020 to 2022", category: "Full-stack", deliverables: ["Production web apps", "Persistent data layers"] },
  { title: "Working with distributed systems", description: "Added cloud platforms, CI workflows, and databases so ideas survive beyond a local machine.", year: "2022 to 2024", category: "Architecture", deliverables: ["Cloud pipelines", "CI workflows"] },
  { title: "Exploring AI & interactive ideas", description: "Now splitting time between applied intelligence, data visualization, and interactive engines.", year: "2024 to Present", category: "AI Lab", deliverables: ["Applied AI prototypes", "Interactive experiments"] },
]);

export const SITE_SETTINGS_DEFAULTS: SiteSettings = {
  email: "andikapiyo12@gmail.com",
  adminName: "Andika Piyo",
  adminRole: "Full-stack Developer",
  adminAvatarUrl: "/images/andika-profile.png",
  linkedinUrl: "https://www.linkedin.com/in/andika-vio-pratama-/",
  githubUrl: "https://github.com/Phiy-O",
  instagramUrl: "https://www.instagram.com/si.piyow/",
  threadsUrl: "https://www.threads.net/@si.piyow",
  resumeUrl: "",
  aboutName: "Andika Vio Pratama",
  aboutRole: "Software Engineer",
  aboutLocation: "Indonesia [UTC+7]",
  aboutFocus: "Applied AI & Reliable Systems",
  aboutIntro:
    "I'm Andika Vio Pratama, a software developer and Informatics student at Universitas Alma Ata, Yogyakarta, Indonesia. I build web applications with Next.js, TypeScript, and PostgreSQL, and write about software engineering, AI, and technology on this site. My work usually starts with a simple question, then grows into an interface, an API, and the data layer underneath. I care about software that is easy to understand, dependable in daily use, and honest about the problem it solves. This site is where I keep that process visible: projects I have shipped, experiments I am still learning from, and notes on the tools and ideas that shape how I build.",
  aboutDiscipline: "Frontend, Backend & Applied AI",
  aboutPhilosophy: "Useful, reliable, thoughtfully simple",
  aboutRuntime: "TypeScript · Python · PostgreSQL",
  aboutJourney: journey,
  aboutPillars: pillars,
  aboutTimeline: timeline,
  aboutQuote: "Ideas are worth thinking about. Then they are worth building.",
};
