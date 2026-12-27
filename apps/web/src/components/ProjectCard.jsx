import { ArrowUpRight, ExternalLink, Github } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function ProjectCard({ project, featured = false }) {
    const Heading = featured ? "h4" : "h5";
    const preview = project.media?.find((item) => item.type === "image");

    return (
        <article className={featured
            ? "flex min-w-0 flex-col rounded-2xl border border-white/15 bg-white/5 transition-colors hover:border-cyan-400/50"
            : "flex min-w-0 flex-col border-t border-white/15"
        }>
            {preview && (
                <div className="relative aspect-video overflow-hidden rounded-t-xl bg-black">
                    <Image
                        src={preview.src}
                        alt={`${project.title} — ${preview.title}`}
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 768px) 45vw, 90vw"
                        className="object-cover"
                    />
                </div>
            )}

            <div className={featured ? "flex flex-1 flex-col p-5" : "flex flex-1 flex-col py-5"}>
                <Heading className="text-xl font-semibold leading-snug text-white">
                    <Link
                        href={`/project/${project.slug}`}
                        prefetch={false}
                        className="inline-flex items-baseline gap-2 rounded-sm underline-offset-4 hover:text-cyan-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300"
                    >
                        {project.title}
                        <ArrowUpRight aria-hidden="true" size={16} className="shrink-0 text-cyan-300" />
                    </Link>
                </Heading>
                {featured && <p className="mt-1 text-sm text-cyan-200">{project.domain}</p>}
                <p className="mt-3 text-sm leading-relaxed text-white/80">{project.shortDesc}</p>
                <ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.map((technology) => (
                        <li key={technology} className="rounded-md bg-white/10 px-2 py-1 text-xs text-white/90">
                            {technology}
                        </li>
                    ))}
                </ul>
                <div className="mt-auto flex flex-wrap gap-x-4 pt-3 text-sm">
                    <a href={project.github} target="_blank" rel="noopener noreferrer"
                        aria-label={`GitHub for ${project.title}`}
                        className="inline-flex min-h-11 items-center gap-2 rounded-sm text-white/85 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-cyan-300">
                        <Github aria-hidden="true" size={15} /> GitHub
                    </a>
                    {project.live && (
                        <a href={project.live} target="_blank" rel="noopener noreferrer"
                            aria-label={`${project.liveLabel || "Live demo"} for ${project.title}`}
                            className="inline-flex min-h-11 items-center gap-2 rounded-sm text-cyan-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-cyan-300">
                            <ExternalLink aria-hidden="true" size={15} /> {project.liveLabel || "Live demo"}
                        </a>
                    )}
                </div>
            </div>
        </article>
    );
}
