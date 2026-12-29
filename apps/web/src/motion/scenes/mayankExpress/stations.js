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
    "02": "/about",
    "03": "/universe/projects",
    "04": "/universe/experience",
    "05": "/universe/education",
    "06": "/universe/skills",
    "07": "/universe/achievements",
    "08": "/home#contact",
  },
};

// All 8 main website sections ordered to match the portfolio nav (Landing -> About -> Projects -> Experience -> Education -> Skills -> Achievements -> Contact)
export const STATIONS = [
  { id: "01", key: "landing", short: "HOME", name: "LANDING", cta: "ENTER SITE ↗", sticky: "MS", leftPill: "DEV · AI",
    sub: "Software dev & AI student", boardMeta: "42 builds · 38 tools · 2 roles · Open Source",
    stat: ["MS", "2026"], tickerL: "SOFTWARE DEVELOPER · AI ENGINEERING", tickerR: "WEB · MOBILE · DEVTOOLS · OPEN SOURCE",
    terminal: ["> whoami", "  mayank.dev", "> focus", "  web + AI"],
    biome: "solar", weather: "clear", accent: "#f2a93b",
    words: ["MAYANK SHARMA", "PORTFOLIO 2026", "FULL STACK", "AI STUDENT"],
    seat: ["#56aab5", "#3f919e", "#265f75", "#184152"], deck: ["#1c4a5c", "#4da6ab", "#347f8d", "#143746"], stripe: ["#3b66e0", "#1e3a94"],
    desc: "Welcome aboard Mayank Sharma’s portfolio — software developer and Artificial Intelligence student building web, mobile, devtool, and applied AI projects.",
    highlights: [
      "Full-stack web & mobile apps, developer utilities, and applied AI",
      "42 documented project records with live demos and source links",
      "Active open-source contributor (JupyterLab, Meshery, Layer5)"
    ],
    stats: ["42 Projects", "38 Tools", "2 Roles", "CGPA 8.0"],
    tags: ["Mayank Sharma", "Full Stack", "AI Student", "Open Source"] },
  { id: "02", key: "about", short: "BIO", name: "ABOUT", cta: "OPEN ABOUT ↗", sticky: "IO", leftPill: "BIO · CV",
    sub: "KraftlyWebStudio · AI · OSS", boardMeta: "Freelance Dev @ KraftlyWebStudio · AI Student",
    stat: ["AI", "OSS"], tickerL: "KRAFTLYWEBSTUDIO · RISHIHOOD UNIV", tickerR: "JUPYTERLAB · MESHERY · RÉSUMÉ",
    terminal: ["> from", "  Haldwani", "> uni", "  Rishihood"],
    biome: "market", weather: "clear", accent: "#eb644f",
    words: ["ABOUT ME", "KRAFTLYWEB", "OPEN SOURCE", "BUILDER"],
    seat: ["#eb8e7e", "#d66858", "#9c4034", "#6e2920"], deck: ["#782c24", "#e37e6d", "#bd5243", "#612119"], stripe: ["#eb644f", "#a83828"],
    desc: "Freelance software developer at KraftlyWebStudio and B.Tech AI student at Newton School of Technology, Rishihood University. Downloadable résumé & full background on the site.",
    highlights: [
      "Freelance developer delivering client integrations & automated deploys",
      "Bridges product engineering, developer tooling, ML, and open source",
      "Includes full biography, portrait, and downloadable résumé PDF"
    ],
    stats: ["KraftlyWeb", "B.Tech AI", "Open Source", "Résumé PDF"],
    tags: ["Bio", "KraftlyWebStudio", "Rishihood", "Résumé"] },
  { id: "03", key: "projects", short: "WORK", name: "PROJECTS", cta: "PROJECTS ↗", sticky: "42", leftPill: "42 BUILDS",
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
  { id: "04", key: "experience", short: "EXP", name: "EXPERIENCE", cta: "EXPERIENCE ↗", sticky: "XP", leftPill: "2 ROLES",
    sub: "Freelance & internship", boardMeta: "KraftlyWebStudio · Plugseal · Remote",
    stat: ["2", "ROLES"], tickerL: "KRAFTLYWEBSTUDIO (DEC 2025–PRESENT)", tickerR: "PLUGSEAL INNOVATION (APR–JUL 2025)",
    terminal: ["> now", "  Kraftly", "> prev", "  Plugseal"],
    biome: "skyline", weather: "rain", accent: "#5b82f6",
    words: ["EXPERIENCE", "KRAFTLYWEB", "PLUGSEAL", "SHIPPED PROD"],
    seat: ["#6d88cf", "#4a66b3", "#2b4280", "#1b2b59"], deck: ["#1e3263", "#5a79c9", "#3c58a3", "#152347"], stripe: ["#4c74e6", "#233c8c"],
    desc: "Production engineering across client freelance builds and software internship work — integrating CMS, CRM, shipping APIs, automated CI/CD, and API debugging.",
    highlights: [
      "KraftlyWebStudio (Dec 2025–Present): end-to-end client web apps & automation",
      "Plugseal Innovation Services (Apr–Jul 2025): React, REST APIs & DB flows",
      "Integrated Zoho, Strapi CMS, and Shiprocket; tested with Postman"
    ],
    stats: ["2 Roles", "Remote", "Zoho/Strapi", "Shiprocket"],
    tags: ["KraftlyWebStudio", "Plugseal", "REST APIs", "CMS & Shipping"] },
  { id: "05", key: "education", short: "EDU", name: "EDUCATION", cta: "EDUCATION ↗", sticky: "AI", leftPill: "2024–2028",
    sub: "B.Tech AI · CGPA 8.0/10", boardMeta: "Newton School of Technology · Rishihood · 8.0",
    stat: ["8.0", "CGPA"], tickerL: "NEWTON SCHOOL · RISHIHOOD UNIV (2024–28)", tickerR: "BLM ACADEMY HALDWANI · CLASS X & XII",
    terminal: ["> deg", "  B.Tech AI", "> cgpa", "  8.0 / 10"],
    biome: "campus", weather: "clear", accent: "#58b368",
    words: ["B.TECH AI", "RISHIHOOD", "CGPA 8.0/10", "BLM ACADEMY"],
    seat: ["#7bc286", "#58a365", "#356e41", "#204728"], deck: ["#24522e", "#6db878", "#488f53", "#1c3d23"], stripe: ["#4ba65c", "#2a6936"],
    desc: "B.Tech in Artificial Intelligence at Newton School of Technology, Rishihood University (2024–2028, CGPA 8.0/10). Senior Secondary & Secondary schooling at BLM Academy, Haldwani.",
    highlights: [
      "B.Tech in Artificial Intelligence · Rishihood University (2024–2028)",
      "Current cumulative grade: CGPA 8.0 / 10",
      "BLM Academy, Haldwani: Class XII (2022–23) & Class X (2020–21)"
    ],
    stats: ["CGPA 8.0", "2024–2028", "B.Tech AI", "BLM Academy"],
    tags: ["2024–2028", "Newton School", "Rishihood", "BLM Academy"] },
  { id: "06", key: "skills", short: "TECH", name: "SKILLS", cta: "SKILLS ↗", sticky: "38", leftPill: "38 SKILLS",
    sub: "38 tools & frameworks", boardMeta: "Web · Mobile · APIs · DevOps · Applied AI",
    stat: ["38", "TOOLS"], tickerL: "TS · REACT · NEXT · NODE · FASTAPI · PRISMA", tickerR: "POSTGRES · REDIS · DOCKER · PYTORCH · SKLEARN",
    terminal: ["> count", "  38 tools", "> ml/api", "  PyTorch+"],
    biome: "circuit", weather: "clear", accent: "#3ab395",
    words: ["TECH STACK", "TYPESCRIPT", "NEXT · NODE", "PYTORCH · SQL"],
    seat: ["#5cbda6", "#3da18b", "#246e5e", "#164a3f"], deck: ["#1b5247", "#4cb89f", "#2f8c77", "#143d34"], stripe: ["#2fa388", "#1a6857"],
    desc: "38 core skills spanning frontend, mobile, backend APIs, relational/NoSQL databases, CMS & logistics integrations, CI/CD testing, and machine learning.",
    highlights: [
      "Frontend & Mobile: HTML/CSS, JS/TS, React, Next.js, Tailwind, React Native, Expo",
      "Backend & Data: Node, Express, FastAPI, Prisma, Postgres, MongoDB, MySQL, Redis",
      "DevOps & AI: Docker, GitHub Actions, Playwright, Postman, NumPy, Pandas, PyTorch"
    ],
    stats: ["38 Skills", "Web/Mobile", "APIs & DBs", "AI & CI/CD"],
    tags: ["TypeScript", "React / Next.js", "Python / FastAPI", "Docker & AI"] },
  { id: "07", key: "achievements", short: "WINS", name: "ACHIEVEMENTS", cta: "AWARDS ↗", sticky: "★", leftPill: "GOLD · LFX",
    sub: "Gold · LFX · 100 days", boardMeta: "WorldQuant Gold · LFX · JupyterLab PR #20603",
    stat: ["100d", "STREAK"], tickerL: "WORLDQUANT CHALLENGE GOLD · BRAIN RC", tickerR: "LINUX FOUNDATION LFX · JUPYTERLAB · MESHERY",
    terminal: ["> wq", "  Gold RC", "> oss", "  LFX+JLab"],
    biome: "alpine", weather: "snow", accent: "#f0c850",
    words: ["WORLDQUANT", "GOLD · LFX", "JUPYTERLAB", "LEETCODE 100"],
    seat: ["#827858", "#6b6142", "#4a422b", "#2e2919"], deck: ["#38311d", "#b59a4a", "#87702e", "#2b2515"], stripe: ["#f0c850", "#9e7716"],
    desc: "Competitive research, mentorship, problem-solving streaks, and merged open-source contributions across developer tooling and cloud-native ecosystems.",
    highlights: [
      "WorldQuant Challenge Gold (Oct 2026) & BRAIN Research Consultant",
      "Linux Foundation LFX Mentorship mentee with Magma Core",
      "CodeChef 50-day Gold & Silver badges; LeetCode 100 Days Badge; JupyterLab PR #20603"
    ],
    stats: ["WQ Gold", "LFX Mentee", "LC 100d", "JLab PR"],
    tags: ["WorldQuant Gold", "LFX Mentee", "CodeChef & LC", "Open Source"] },
  { id: "08", key: "contact", short: "MAIL", name: "CONTACT", cta: "CONTACT ↗", sticky: "@", leftPill: "LET'S TALK",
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
];

export const TERMINAL_SCRIPTS = [
  ["> pnpm dev", "  ready 412ms", "> pytest -q", "  42 passed ✓"],
  ["> git status", "  clean main", "> git push", "  deployed ✓"],
  ["> mayank --id", "  full-stack", "> status", "  open source"],
  ["> pnpm build", "  next 16 ok", "> perf check", "  60 fps ✓"],
];
export const PHONE_TOASTS = ["PR merged ✓", "Deploy live!", "Chai break?", "Build green!", "★ 1 new star"];
export const BOT_LABELS = ["OK", "HI", "♥", "JS", "GO"];
