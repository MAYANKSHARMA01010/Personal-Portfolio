# Personal Portfolio repository guide

This repository is Mayank Sharma’s developer portfolio. It brings together a personal introduction, résumé, education, skills, projects, internship experience, and a contact form. The implementation inventory is based on commit `4aacccb` and updated for the monorepo migration. Portfolio claims are recorded as written in the source. The deployed site, linked projects, and form delivery were outside the scope of this inventory.

## Stack and local workflow

- Next.js 16.1.3 and React 19.2.3, written in JavaScript and JSX. Routes use the App Router, with a legacy Pages Router redirect for `/About`.
- Tailwind CSS 4.1.18 through `@tailwindcss/postcss`. Global styles live in `apps/web/src/app/globals.css`. The app layout loads Geist and Geist Mono through `next/font`.
- Framer Motion handles entrance, scroll, and gallery animations. Lucide React and React Icons supply icons, and React Hot Toast supplies contact-form feedback.
- `package.json` pins pnpm 11.24.0, and `pnpm-lock.yaml` records dependencies. Use `pnpm install` and `pnpm dev` for local development at `http://localhost:3000`. Use `pnpm build` and then `pnpm start` to run a production build locally. The development and build scripts use Turbopack. The workspace allows the install script for the locked `sharp@0.34.5` image dependency.
- `apps/web/jsconfig.json` maps `@/*` to the app’s `src/*`. `apps/web/next.config.mjs` sets the Turbopack root to the workspace directory. The root development, build, and start scripts delegate to `@portfolio/web`.
- The README records a Vercel deployment at [mayank-sharma-personal-portfolio.vercel.app](https://mayank-sharma-personal-portfolio.vercel.app/).

## Folder structure

```text
.
├── .github/workflows/ci.yml    # Frozen workspace install and web build
├── apps/
│   ├── web/
│   │   ├── public/             # Existing media and résumé at their original URLs
│   │   │   └── fonts/, images/{profile,projects}/, video/, models/, resume/
│   │   ├── src/
│   │   │   ├── app/            # Landing, Universe, and project routes
│   │   │   │   └── [locale]/   # Reserved for localized routes
│   │   │   ├── features/      # home, about, universe, projects, contact
│   │   │   ├── motion/        # primitives, timelines, scenes, shaders, preferences
│   │   │   ├── components/, data/, lib/, pages/, sections/
│   │   │   └── i18n/, styles/
│   │   ├── tests/              # e2e and visual
│   │   ├── .env.example
│   │   └── package.json, jsconfig.json, next.config.mjs, postcss.config.mjs
│   ├── api/                    # src/{routes,services,repositories,integrations,config}, tests
│   └── worker/                 # src/jobs, tests
├── packages/                   # ui, contracts
├── content/                    # messages, locales/{en,hi}
├── database/                   # migrations, seeds
├── design/                     # storyboards, motion-references, source-assets
├── scripts/                    # dev, content, media, release
├── docs/                       # architecture, decisions, accessibility, runbooks
├── infra/                      # local, deploy
└── package.json, pnpm-lock.yaml, pnpm-workspace.yaml, README.md, agent.md
```

The current web app runs from `apps/web`. Existing source and media moved together to preserve routes, imports, and asset URLs. The new feature, motion, and public asset subdivisions are ready for future work alongside the existing files.

The API, worker, database, shared packages, localization, and other reserved directories are scaffolding. Add a `.gitkeep` only to an empty leaf directory that Git needs to track. Remove it when adding a real file or a tracked child directory. Keep translated UI messages under `content/messages` and translated portfolio copy under `content/locales/<locale>`. Keep shared animation primitives and scene code under `apps/web/src/motion`.

CI builds the web app. Preview and production deployment remain with the Vercel project. Set its Root Directory to `apps/web` when deploying this layout.

## Routes and features

| Route | Current implementation |
| --- | --- |
| `/` | Full-screen interactive Mayank Express 2026 canvas (`apps/web/src/features/home/ExpressPortfolio.jsx`, scenes in `apps/web/src/motion/scenes/mayankExpress/`, styles in `apps/web/src/styles/express.css`). Each car navigates to the matching section route. |
| `/home` | Classic dark/cyan space-themed landing page inside the `(site)` route group, with floating glassmorphic `Navbar` (including an `Express` link back to `/`), looping video hero, particles, typing roles, `My Universe` folder cards, and contact form (`/home#contact`). |
| `/universe` | Redirects to `/universe/education`. |
| `/universe/education` | Three records covering B.Tech in Artificial Intelligence at Newton School of Technology, Rishihood University (2024–2028, CGPA 8.0/10), and Class XII (2022–2023) and Class X (2020–2021) at BLM Academy, Haldwani. |
| `/universe/skills` | Grid of 38 entries from `apps/web/src/lib/allSkillData.jsx`, covering web and mobile development, databases, data structures, Python tooling, design, and other tools. Icons use remote image URLs. |
| `/universe/projects` | Eight featured projects and a catalog grouped by domain with technology tags, combinable filters, and a reset state. |
| `/universe/experience` | Remote freelance development at KraftlyWebStudio (Dec 2025–present), followed by the Software Developer Intern role at Plugseal Innovation Services Pvt. Ltd. (Apr–Jul 2025). |
| `/universe/achievements` | WorldQuant Challenge Gold, LFX mentorship with Magma Core, coding badges, and open-source contributions. |
| `/project/[slug]` | Shows the project’s description, domain, technologies, GitHub reference, and any verified demo, screenshots, or companion links. Unknown slugs return 404. |
| `/about` | Profile summary, portrait, experience link, and résumé download. The legacy `/About` URL redirects here. |

The five Universe pages share the video backdrop, navigation tabs, a back arrow to `/home`, and an `Express ↗` link back to `/`. Unknown Universe section keys use the 404 path.

## Project catalog

`apps/web/src/lib/allProjectData.jsx` is the shared source for the Projects listing and detail routes. The catalog contains 42 projects and open-source contributions across 12 domains. Entries use a stable slug, title, domain, description, technology tags, and GitHub reference. Add a live URL only when it leads to the correct project and a gallery only when actual project media is available. Related links can point to companion repositories, releases, or individual contributions.

The first eight entries are featured in editorial order: Grid Accord, ShopSmart, DevDesk, Campus Connect, AquaScope, AutoShorts, SysGuard, and Systolic Array Matrix Multiplication Accelerator. With filters cleared, those eight appear once above the domain groups. Active filters search the entire catalog. Earlier projects with local screenshots keep their existing media and slugs.

## Contact and external dependencies

The Contact section provides email and phone links plus a name, email, and message form. The browser sends the form directly to Web3Forms using `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY`. Copy `apps/web/.env.example` to `apps/web/.env.local` for local submissions and supply the deployment value through Vercel's environment settings. The private environment backup's portfolio README and manifest reference the same Web3Forms variable already in the template. The form handles required fields, pending submission, success and error toasts, and clearing fields after success. Portfolio content is stored in the repository. The contact submission is the only service integration implemented by the portfolio itself, alongside external assets and outbound profile and project links.

## Development history

- The repository began with Create Next App (`72b09fa`). Early commits added the footer, navbar, landing section, and Universe hub.
- Subsequent commits built the education, skills, project, experience, and contact sections. `0193dec` revised the Universe and began the pnpm migration. `f1b196f` recorded the Web3Forms integration.
- `7e6b6c9` introduced per-project pages, followed by the résumé button in `284ea66`. Later commits added portfolio entries and screenshots for Tic-Tac-Toe JS, Calculator JS, NexTech Solutions, and GroWay.
- `f26ab7a` moved the project records into comments and left the exported array empty. `4aacccb` pinned pnpm in the manifest.
