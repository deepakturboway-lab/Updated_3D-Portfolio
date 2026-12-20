import { BRAND_ICONS } from "@/content/icon-paths";

/**
 * Single source of truth for every word on the site.
 *
 * VERIFIED from design/reference/brief.md:
 *   name, roles, field, email, phone, LinkedIn, Instagram, X.
 *
 * EDITABLE PLACEHOLDERS (replace with your real details when ready):
 *   bio paragraphs, stats, skill groups, projects, experience, education, certifications.
 */

export type SkillGroupId = "ai" | "web" | "design" | "tools";

export type Project = {
  id: string;
  index: string;
  title: string;
  tagline: string;
  year: string;
  category: string;
  role: string;
  timeline: string;
  blurb: string;
  description: string;
  approach: string[];
  stack: string[];
  art: "vision" | "pulse" | "nova" | "tide";
};

export const site = {
  name: "DEEPAK R",
  firstName: "Deepak",
  initial: "R",
  eyebrow: "AI & ML Student",
  roleLine: ["AI Engineer", "Graphic Designer"],
  field: "AI & ML",
  availability: "Open to AI/ML internships & freelance design",
  location: "Tamil Nadu, India",
  timezone: "IST · UTC+5:30",
  tagline: "I build intelligent things that look like they were designed by a human — and design things that think.",
  intro:
    "AI & ML student, graphic designer, and interface tinkerer. I turn models, pixels and a little too much curiosity into work that feels calm, useful and alive.",
  about: [
    "I'm Deepak R — an AI & ML student and self-taught graphic designer who lives in the overlap between how things work and how they feel. One day I'm training a model or wiring a retrieval pipeline; the next I'm kerning a wordmark or lighting a 3D scene.",
    "I care about the last ten percent: the easing on a button, the contrast of a label, the way an answer is explained. That's usually where a project stops feeling like a demo and starts feeling like a product.",
    "Right now I'm going deeper into deep learning, applied LLMs and real-time WebGL — and saying yes to internships and freelance briefs that are a little too ambitious.",
  ],
  now: [
    { label: "Learning", value: "Deep learning, RAG systems and shader-driven interfaces" },
    { label: "Building", value: "Small AI tools with a designer's eye for detail" },
    { label: "Open to", value: "AI/ML internships, freelance brand & web work" },
  ],
  stats: [
    { value: 3, suffix: "+", label: "Years creating" },
    { value: 15, suffix: "+", label: "Projects shipped" },
    { value: 12, suffix: "+", label: "AI toolkits explored" },
    { value: 5, suffix: "", label: "Design disciplines" },
  ],
  contact: {
    email: "deepakr.in3@gmail.com",
    phoneDisplay: "8754257904",
    phoneHref: "tel:+918754257904",
    emailHref: "mailto:deepakr.in3@gmail.com",
    note: "The fastest way to reach me is email or LinkedIn. I usually reply within a day.",
    rows: [
      {
        id: "linkedin",
        label: "LinkedIn",
        value: "/in/deepak-r-1873a8338",
        href: "https://www.linkedin.com/in/deepak-r-1873a8338",
        external: true,
      },
      {
        id: "instagram",
        label: "Instagram",
        value: "@deepakkkk_r",
        href: "https://www.instagram.com/deepakkkk_r",
        external: true,
      },
      {
        id: "email",
        label: "Email",
        value: "deepakr.in3@gmail.com",
        href: "mailto:deepakr.in3@gmail.com",
        external: false,
      },
      {
        id: "phone",
        label: "Phone",
        value: "8754257904",
        href: "tel:+918754257904",
        external: false,
      },
      {
        id: "x",
        label: "X",
        value: "@Deepakkk_R",
        href: "https://x.com/Deepakkk_R",
        external: true,
      },
    ],
  },
  nav: [
    { id: "about", label: "About", index: "01" },
    { id: "skills", label: "Skills", index: "02" },
    { id: "work", label: "Work", index: "03" },
    { id: "journey", label: "Journey", index: "04" },
    { id: "contact", label: "Contact", index: "05" },
  ],
} as const;

export const socialLinks = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/deepak-r-1873a8338",
    external: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/deepakkkk_r",
    external: true,
  },
  { id: "email", label: "Email", href: "mailto:deepakr.in3@gmail.com", external: false },
  { id: "x", label: "X", href: "https://x.com/Deepakkk_R", external: true },
] as const;

export const skillGroups: {
  id: SkillGroupId;
  label: string;
  short: string;
  blurb: string;
  icons: string[];
}[] = [
  {
    id: "ai",
    label: "AI & Machine Learning",
    short: "AI / ML",
    blurb: "Models, data and the pipelines that put them to work.",
    icons: [
      "python",
      "pytorch",
      "tensorflow",
      "scikitlearn",
      "huggingface",
      "openai",
      "langchain",
      "numpy",
      "pandas",
      "jupyter",
    ],
  },
  {
    id: "web",
    label: "Web & Interfaces",
    short: "Web",
    blurb: "Fast, accessible front-ends with a little dimension.",
    icons: [
      "html5",
      "css",
      "javascript",
      "typescript",
      "react",
      "nextdotjs",
      "tailwindcss",
      "threedotjs",
      "nodedotjs",
      "fastapi",
    ],
  },
  {
    id: "design",
    label: "Design & Motion",
    short: "Design",
    blurb: "Identity, layout and 3D visuals with a consistent pulse.",
    icons: ["figma", "photoshop", "illustrator", "canva", "blender", "framer"],
  },
  {
    id: "tools",
    label: "Tools & Workflow",
    short: "Tools",
    blurb: "The everyday kit that ships things and keeps them tidy.",
    icons: ["git", "github", "vscode", "vercel", "postman", "docker", "gsap", "streamlit"],
  },
];

/**
 * Icons that float around the hero portrait (R3F, desktop).
 * Positions are world units for camera z=9.6 / fov=38 (see IconConstellation).
 */
export type HeroIcon = {
  id: string;
  tile: string;
  logo: string;
  pos: [number, number, number];
  rot: [number, number, number];
  speed: number;
};

export const heroIcons: HeroIcon[] = [
  { id: "html5", tile: "#E34F26", logo: "#ffffff", pos: [-1.78, 1.86, 0.3], rot: [0.1, 0.42, -0.14], speed: 0.72 },
  { id: "css", tile: "#1572B6", logo: "#ffffff", pos: [1.8, 1.5, 0.2], rot: [-0.1, -0.46, 0.16], speed: 0.63 },
  { id: "javascript", tile: "#F7DF1E", logo: "#141414", pos: [1.84, -0.15, 0.42], rot: [0.14, -0.5, -0.1], speed: 0.81 },
  { id: "react", tile: "#0B2538", logo: "#61DAFB", pos: [-1.82, 0.22, 0.34], rot: [-0.08, 0.48, 0.12], speed: 0.69 },
  { id: "git", tile: "#F05032", logo: "#ffffff", pos: [-1.74, -1.84, 0.22], rot: [0.16, 0.36, 0.1], speed: 0.77 },
  { id: "openai", tile: "#10A37F", logo: "#ffffff", pos: [1.76, -1.9, 0.26], rot: [-0.14, -0.4, -0.12], speed: 0.65 },
];

export const projects: Project[] = [
  {
    id: "aether-vision",
    index: "01",
    title: "Aether Vision — AI Automation & Workflow",
    tagline: "A study companion that actually understands your slides.",
    year: "2026",
    category: "Applied AI",
    role: "AI Automation Engineer · Interface",
    timeline: "4 weeks",
    blurb:
      "An automated multimodal workflow that ingests lecture slides and recorded class audio, maps spoken context to visual content, and explains complex concepts back in your own words.",
    description:
      "A study companion that actually understands your slides. An automated multimodal workflow that ingests lecture slides and recorded class audio, maps spoken context to visual content, and explains complex concepts back in your own words.",
    approach: [
      "n8n workflow that chains slide parsing, audio transcription and retrieval into one automated pipeline.",
      "Spoken lecture context mapped to the matching slide, diagram or whiteboard capture.",
      "Explanations rewritten in the student's own words, with citations back to the source material.",
    ],
    stack: ["n8n", "workflow", "openai", "python", "nextdotjs"],
    art: "vision",
  },
  {
    id: "pulseboard",
    index: "02",
    title: "Pulseboard",
    tagline: "A sentiment radar for communities that never sit still.",
    year: "2026",
    category: "Machine Learning",
    role: "ML Engineer · Data Visualisation",
    timeline: "3 weeks",
    blurb:
      "A live dashboard that reads thousands of posts, finds the mood of a community and flags the conversation before it boils over.",
    description:
      "Pulseboard started as a notebook experiment and grew into a small real-time analytics product. It classifies posts with a fine-tuned transformer, clusters the emerging themes and plots sentiment through time.",
    approach: [
      "Fine-tuned Hugging Face transformer for short, noisy community text.",
      "Topic clustering that surfaces what people are actually arguing about.",
      "FastAPI streaming layer feeding a lightweight React dashboard.",
    ],
    stack: ["python", "huggingface", "scikitlearn", "fastapi", "react"],
    art: "pulse",
  },
  {
    id: "nova-identity",
    index: "03",
    title: "Nova Identity",
    tagline: "A modular brand system for a student AI collective.",
    year: "2025",
    category: "Brand · Art Direction",
    role: "Brand Designer",
    timeline: "5 weeks",
    blurb:
      "A flexible identity built around a single soft geometric mark — designed to live on posters, reels, slides and stickers without losing itself.",
    description:
      "Nova needed a brand that felt academic but not dusty. The system pairs a chameleon logomark with an editorial serif and a small family of gradient meshes, so volunteers can make new assets that still look like Nova.",
    approach: [
      "Primary mark, four responsive logo lockups and a 12-column layout grid.",
      "Gradient system tuned for both LED screens and risograph printing.",
      "Reusable Figma kit, social templates and a 3D launch poster.",
    ],
    stack: ["figma", "illustrator", "photoshop", "blender"],
    art: "nova",
  },
  {
    id: "tidewave",
    index: "04",
    title: "Tidewave",
    tagline: "An ocean you can move with your cursor.",
    year: "2026",
    category: "Creative Development",
    role: "Creative Developer",
    timeline: "2 weeks",
    blurb:
      "An interactive WebGL seascape that breathes with the pointer, shifts from noon to midnight and carries a tiny glass UI above the water.",
    description:
      "Tidewave is a love letter to the horizon. A custom shader paints a layered ocean, the sun drags a reflection across the surface and the whole scene crossfades into a moonlit snowfall after dark.",
    approach: [
      "Custom WebGL shaders for water, bloom and weather particles.",
      "Scroll-scrubbed camera and sun path driven by GSAP ScrollTrigger.",
      "Glass UI layer that sits over the scene without blocking interaction.",
    ],
    stack: ["threedotjs", "react", "gsap", "typescript", "tailwindcss"],
    art: "tide",
  },
];

export const experience = [
  {
    role: "Freelance Graphic Designer",
    org: "Independent · Remote",
    period: "2023 — Present",
    points: [
      "Visual identities, posters and social systems for student clubs, creators and small businesses.",
      "Built reusable template kits that keep a brand consistent across feeds, slides and print.",
    ],
    stack: ["figma", "photoshop", "illustrator", "canva"],
  },
  {
    role: "AI / ML Project Builder",
    org: "Self-directed · Coursework & experiments",
    period: "2024 — Present",
    points: [
      "Shipped small machine-learning apps end to end — data, model, API and interface.",
      "Exploring LLM tooling, RAG pipelines and computer vision through weekly builds.",
    ],
    stack: ["python", "pytorch", "openai", "streamlit"],
  },
];

export const education = {
  degree: "B.E. Artificial Intelligence & Machine Learning",
  school: "Engineering coursework · India",
  period: "2024 — 2028 (expected)",
  coursework: ["Deep Learning", "Data Structures", "Computer Vision", "Natural Language Processing", "Linear Algebra", "DBMS"],
};

export const certifications = [
  { name: "Agent Architecture", issuer: "Applied AI systems", status: "Ongoing" },
  { name: "Deep Learning Specialization", issuer: "DeepLearning.AI", status: "In progress" },
  { name: "Machine Learning foundations", issuer: "Self-paced coursework", status: "Ongoing" },
  { name: "UI / UX & Brand Systems", issuer: "Project-based practice", status: "Ongoing" },
  { name: "Prompt Engineering & RAG", issuer: "Applied practice", status: "Building" },
];

export const skillMeta = (id: string) => BRAND_ICONS[id];
