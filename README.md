# Mayank Sharma - Personal Portfolio

Welcome to my personal portfolio website! This project is a digital showcase of my work, skills, and professional journey as a developer. It features a modern, space-themed design with smooth animations and interactivity to provide an immersive user experience.

## 🚀 Live Demo

You can view the live demo here: [Portfolio Link](https://mayank-sharma-personal-portfolio.vercel.app/)

## 🛠️ Tech Stack

This project is built using the latest web technologies to ensure superior performance, scalability, and a premium aesthetic.

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Notifications**: [React Hot Toast](https://react-hot-toast.com/)
- **Icons**: [Lucide React](https://lucide.dev/) & [React Icons](https://react-icons.github.io/react-icons/)
- **Fonts**: [Geist](https://vercel.com/font) (Optimized with `next/font`)
- **Package Manager**: pnpm (recommended) / npm

## ✨ Key Features

- **Dynamic Project Pages**: Source links, technology tags, and available demos and screenshots for verified work, such as `/project/grid-accord`.
- **Project Catalog**: Eight featured projects and a domain-grouped catalog with domain and technology filters.
- **Interactive "Universe"**: A central hub navigating to Education, Skills, Projects, and Experience sections.
- **Immersive Animations**:
  - Particle effects and floating elements.
  - Smooth typing effects.
  - Page transitions and scroll animations.
- **Resume Download**: Easily accessible resume download button.
- **Contact Form**: Functional contact form powered by Web3Forms with toast notifications.
- **Responsive & Modern**: Fully responsive glassmorphism design optimized for all devices.

## Project structure

The Next.js site lives in `apps/web`. The workspace also provides dedicated directories for the API, worker, shared packages, localized content, database, design assets, documentation, scripts, and infrastructure. See [agent.md](agent.md) for the full map and the status of each area.

## Local development

Use Node.js 22 or later and the pnpm version pinned in the root `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000/). Use `pnpm build` and `pnpm start` from the workspace root to run the production build locally.

To enable contact form submissions, copy `apps/web/.env.example` to `apps/web/.env.local` and set `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY`. The site can build without it.

## Deployment

For a Vercel deployment, select `apps/web` as the project's Root Directory and use the repository's pnpm workspace. Configure `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` in the relevant Vercel environments. The GitHub Actions CI workflow installs the workspace and runs the web build.

## 📬 Contact

Feel free to reach out to me!

- **Email**: mayanksharma01010@gmail.com
- **LinkedIn**: [mayanksharma3369](https://linkedin.com/in/mayanksharma3369)
- **GitHub**: [MAYANKSHARMA01010](https://github.com/MAYANKSHARMA01010)

---

_Built with ❤️ by Mayank Sharma_
