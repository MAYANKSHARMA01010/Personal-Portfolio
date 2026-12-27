import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectGallery from "@/components/ProjectGallery";
import { projects } from "@/lib/allProjectData";

const actionClass = "inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300";

export default async function ProjectPage({ params }) {
    const { slug } = await params;
    const project = projects.find((entry) => entry.slug === slug);

    if (!project) notFound();

    return (
        <div className="min-h-screen bg-neutral-950 text-white selection:bg-cyan-500/30">
            <nav aria-label="Project navigation" className="border-b border-white/10">
                <div className="mx-auto max-w-7xl px-6 py-3">
                    <Link href="/universe/projects"
                        className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-cyan-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300">
                        <ArrowLeft aria-hidden="true" size={18} /> Back to projects
                    </Link>
                </div>
            </nav>

            <main className="mx-auto max-w-7xl px-6 py-10 md:py-16">
                <div className={project.media?.length ? "grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "max-w-3xl"}>
                    <div className="min-w-0">
                        <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">{project.title}</h1>
                        <p className="mt-3 text-sm text-cyan-200">{project.domain}</p>
                        <p className="mt-5 max-w-prose text-lg leading-relaxed text-white/85">{project.shortDesc}</p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <a href={project.github} target="_blank" rel="noopener noreferrer"
                                className={`${actionClass} bg-white/5 text-white`}>
                                <Github aria-hidden="true" size={18} /> View on GitHub
                            </a>
                            {project.live && (
                                <a href={project.live} target="_blank" rel="noopener noreferrer"
                                    className={`${actionClass} bg-cyan-300 text-neutral-950`}>
                                    <ExternalLink aria-hidden="true" size={18} /> {project.liveLabel || "Live demo"}
                                </a>
                            )}
                        </div>
                    </div>
                    {project.media?.length > 0 && <ProjectGallery media={project.media} />}
                </div>

                <div className="mt-10 max-w-3xl space-y-8 border-t border-white/15 pt-8">
                    {(project.overview || project.features?.length > 0) && (
                        <section aria-labelledby="project-overview">
                            <h2 id="project-overview" className="text-2xl font-semibold">Overview</h2>
                            {project.overview && <p className="mt-3 max-w-prose leading-relaxed text-white/80">{project.overview}</p>}
                            {project.features?.length > 0 && (
                                <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 text-white/85">
                                    {project.features.map((feature) => <li key={feature}>{feature}</li>)}
                                </ul>
                            )}
                        </section>
                    )}
                    <section aria-labelledby="project-technologies">
                        <h2 id="project-technologies" className="text-2xl font-semibold">Technologies</h2>
                        <ul className="mt-4 flex flex-wrap gap-2">
                            {project.technologies.map((technology) => (
                                <li key={technology} className="rounded-md bg-white/10 px-3 py-1.5 text-sm text-white/90">
                                    {technology}
                                </li>
                            ))}
                        </ul>
                    </section>
                    {project.relatedLinks?.length > 0 && (
                        <section aria-labelledby="project-links">
                            <h2 id="project-links" className="text-2xl font-semibold">Related links</h2>
                            <ul className="mt-2">
                                {project.relatedLinks.map(({ label, url }) => (
                                    <li key={url}>
                                        <a href={url} target="_blank" rel="noopener noreferrer"
                                            className="inline-flex min-h-11 items-center gap-2 rounded-sm text-cyan-300 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
                                            {label} <ExternalLink aria-hidden="true" size={15} />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}
