/**
 * Route metadata and section-specific visual copy for Mayank Express 2026.
 * Edit EXPRESS_PORTFOLIO_CONFIG to redirect any car to an external site later.
 */

export const EXPRESS_PORTFOLIO_CONFIG = {
  // Leave empty ("") to use internal Next.js routes inside apps/web.
  // Set to e.g. "https://example.com" anytime to point all cars to an external site.
  siteUrl: "",
  openInNewTab: false,
  stationPaths: {
    "01": "/home",
    "03": "/universe/projects",
    "04": "/universe/experience",
    "05": "/universe/education",
    "06": "/universe/skills",
    "07": "/universe/achievements",
    "08": "/home#contact",
  },
};

// Stable station IDs preserve existing stop links. Display numbers follow the current route order.
export const STATIONS = [
  { id: "01", key: "landing", name: "INTRO", tooltip: "Meet Mayank", cta: "OPEN HOME ↗", primaryLabel: "Home", secondary: { label: "About & résumé", path: "/about" }, sticky: "MS", leftPill: "DEV · AI",
    sub: "Software developer & AI student", boardMeta: "Developer · AI student · Open source",
    stat: ["MS", "2026"], tickerL: "SOFTWARE DEVELOPER · AI ENGINEERING", tickerR: "WEB · MOBILE · DEVTOOLS · OPEN SOURCE",
    terminal: ["> whoami", "  mayank.dev", "> focus", "  web + AI"],
    biome: "solar", weather: "clear", accent: "#f2a93b",
    words: ["MAYANK SHARMA", "FULL STACK", "AI STUDENT", "OPEN SOURCE"],
    seat: ["#56aab5", "#3f919e", "#265f75", "#184152"], deck: ["#1c4a5c", "#4da6ab", "#347f8d", "#143746"], stripe: ["#3b66e0", "#1e3a94"],
    desc: "Mayank Sharma is a freelance software developer at KraftlyWebStudio and a B.Tech AI student at Newton School of Technology, Rishihood University.",
    highlights: [
      "Builds web and mobile apps, developer tools, and applied AI projects",
      "Contributes to open source, including JupyterLab, Meshery, and Layer5",
      "Full biography and downloadable résumé on the About page"
    ],
    stats: ["42 Projects", "B.Tech AI", "Open Source", "Résumé PDF"],
    tags: ["Full Stack", "Applied AI"] },
  { id: "03", key: "projects", name: "PROJECTS", tooltip: "Browse projects, demos, and source code", cta: "PROJECTS ↗", sticky: "42", leftPill: "42 BUILDS",
    sub: "42 shipped builds · 8 featured", boardMeta: "42 records · 8 featured · Demos & Source",
    stat: ["42", "BUILDS"], tickerL: "GRID ACCORD · AQUASCOPE · SHOPSMART · DEVDESK", tickerR: "CAMPUS CONNECT · AUTOSHORTS · SYSGUARD",
    terminal: ["> total", "  42 repos", "> featured", "  8 live ✓"],
    biome: "studio", weather: "clear", accent: "#e8789a",
    words: ["42 PROJECTS", "GRID ACCORD", "AQUASCOPE", "SYSGUARD"],
    seat: ["#d88ca8", "#bd6888", "#803f59", "#542739"], deck: ["#5e2c41", "#d17e9d", "#a65072", "#471f30"], stripe: ["#d96a8c", "#8f3452"],
    desc: "Complete catalog of 42 project records across smart-grid simulation, water telemetry, e-commerce, developer tooling, campus apps, video pipelines, macOS audits, and hardware sims.",
    highlights: [
      "Grid Accord (solar/EV grid sim), AquaScope (telemetry ML), ShopSmart",
      "DevDesk, Campus Connect, AutoShorts, SysGuard, Systolic Array",
      "Searchable by domain & tech stack with case study detail routes"
    ],
    stats: ["42 Total", "8 Featured", "Live Demos", "GitHub Links"],
    tags: ["42 Builds", "Live Demos", "Source Code", "Case Studies"] },
  { id: "04", key: "experience", name: "CAREER", tooltip: "Freelance work, internship, and achievements", cta: "EXPERIENCE ↗",
    primaryLabel: "Experience", secondary: { label: "Achievements", path: EXPRESS_PORTFOLIO_CONFIG.stationPaths["07"] }, sticky: "XP", leftPill: "2 ROLES",
    sub: "Experience, awards & open source", boardMeta: "Client work · Awards · Open source",
    stat: ["2", "ROLES"], tickerL: "KRAFTLYWEBSTUDIO (DEC 2025–PRESENT)", tickerR: "WORLDQUANT GOLD · LFX · JUPYTERLAB",
    terminal: ["> now", "  Kraftly", "> prev", "  Plugseal"],
    biome: "skyline", weather: "rain", accent: "#5b82f6",
    words: ["CAREER", "KRAFTLYWEB", "WORLDQUANT GOLD", "OPEN SOURCE"],
    seat: ["#6d88cf", "#4a66b3", "#2b4280", "#1b2b59"], deck: ["#1e3263", "#5a79c9", "#3c58a3", "#152347"], stripe: ["#4c74e6", "#233c8c"],
    desc: "Freelance software development and internship experience, alongside competitive research, mentorship, and open-source contributions.",
    highlights: [
      "KraftlyWebStudio (Dec 2025–Present): end-to-end client web apps & automation",
      "Plugseal Innovation Services (Apr–Jul 2025): React, REST APIs & DB flows",
      "WorldQuant Challenge Gold, Linux Foundation LFX mentorship, and JupyterLab contributions"
    ],
    stats: ["2 Roles", "WorldQuant Gold", "LFX Mentee", "JupyterLab PR"],
    tags: ["Client Work", "Open Source"] },
  { id: "05", key: "education", name: "LEARNING", tooltip: "Education and technical skills", cta: "EDUCATION ↗",
    primaryLabel: "Education", secondary: { label: "Skills", path: EXPRESS_PORTFOLIO_CONFIG.stationPaths["06"] }, sticky: "AI", leftPill: "2024–2028",
    sub: "B.Tech AI · CGPA 8.0/10", boardMeta: "B.Tech AI · CGPA 8.0/10 · 38 tools",
    stat: ["8.0", "CGPA"], tickerL: "NEWTON SCHOOL · RISHIHOOD UNIV (2024–28)", tickerR: "TYPESCRIPT · REACT · FASTAPI · PYTORCH",
    terminal: ["> deg", "  B.Tech AI", "> cgpa", "  8.0 / 10"],
    biome: "campus", weather: "clear", accent: "#58b368",
    words: ["B.TECH AI", "RISHIHOOD", "TECH STACK", "PYTORCH · SQL"],
    seat: ["#7bc286", "#58a365", "#356e41", "#204728"], deck: ["#24522e", "#6db878", "#488f53", "#1c3d23"], stripe: ["#4ba65c", "#2a6936"],
    desc: "B.Tech in Artificial Intelligence at Newton School of Technology, Rishihood University, with hands-on skills in web, mobile, backend, and applied AI.",
    highlights: [
      "B.Tech in Artificial Intelligence · Rishihood University (2024–2028)",
      "38 tools and frameworks, including React, FastAPI, PostgreSQL, and PyTorch",
      "BLM Academy, Haldwani: Class XII (2022–23) & Class X (2020–21)"
    ],
    stats: ["CGPA 8.0", "2024–2028", "B.Tech AI", "38 Skills"],
    tags: ["Web & Mobile", "APIs & Data", "Applied AI"] },
  { id: "08", key: "contact", name: "CONTACT", tooltip: "Get in touch", cta: "CONTACT ↗", sticky: "@", leftPill: "LET'S TALK",
    sub: "Let’s build together", boardMeta: "sharmamayank01010@gmail.com · +91 96393 98740",
    stat: ["HI!", "REPLY"], tickerL: "SHARMAMAYANK01010@GMAIL.COM", tickerR: "+91 96393 98740 · GH & LINKEDIN",
    terminal: ["> mail", "  gmail.com", "> call", "  96393.."],
    biome: "river", weather: "clear", accent: "#6eb6d9",
    words: ["LET'S TALK", "EMAIL · PHONE", "GITHUB", "LINKEDIN"],
    seat: ["#82b9d4", "#5d99b8", "#356885", "#204257"], deck: ["#234a61", "#71acc9", "#4781a1", "#183647"], stripe: ["#4c95bd", "#255d7d"],
    desc: "Have a project in mind or a role you’d like to discuss? Open to freelance work, engineering roles, and open-source collaboration.",
    highlights: [
      "Email: sharmamayank01010@gmail.com",
      "Phone: +91 96393 98740",
      "GitHub: @MAYANKSHARMA01010 · LinkedIn: mayanksharma3369"
    ],
    stats: ["Email", "Phone", "GitHub", "LinkedIn"],
    tags: ["Email", "Phone", "GitHub", "LinkedIn"] },
].map((station, index) => ({ ...station, number: String(index + 1).padStart(2, "0") }));

export const LEGACY_STOP_IDS = ["01", "01", "03", "04", "05", "05", "04", "08"];

export const STATION_COUNT_LABEL = String(STATIONS.length).padStart(2, "0");

export const TERMINAL_SCRIPTS = [
  ["> pnpm dev", "  ready 412ms", "> pytest -q", "  42 passed ✓"],
  ["> git status", "  clean main", "> git push", "  deployed ✓"],
  ["> mayank --id", "  full-stack", "> status", "  open source"],
  ["> pnpm build", "  next 16 ok", "> perf check", "  60 fps ✓"],
];
export const PHONE_TOASTS = ["PR merged ✓", "Deploy live!", "Chai break?", "Build green!", "★ 1 new star"];
export const BOT_LABELS = ["OK", "HI", "♥", "JS", "GO"];
