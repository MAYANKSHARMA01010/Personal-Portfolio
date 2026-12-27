"use client";

import { useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import { projects } from "@/lib/allProjectData";

const featuredProjects = projects.filter((project) => project.featured);
const domains = Array.from(new Set(projects.map((project) => project.domain))).sort();
const technologies = Array.from(new Set(projects.flatMap((project) => project.technologies))).sort();
const filterClass = "min-h-11 w-full rounded-lg border border-white/20 bg-neutral-900 px-3 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300";

export default function ProjectsData() {
    const [domain, setDomain] = useState("");
    const [technology, setTechnology] = useState("");
    const isFiltered = Boolean(domain || technology);
    const matchingProjects = projects.filter((project) => (
        (isFiltered || !project.featured) &&
        (!domain || project.domain === domain) &&
        (!technology || project.technologies.includes(technology))
    ));
    const groupedProjects = new Map();
    for (const project of matchingProjects) {
        if (!groupedProjects.has(project.domain)) groupedProjects.set(project.domain, []);
        groupedProjects.get(project.domain).push(project);
    }

    function resetFilters() {
        setDomain("");
        setTechnology("");
    }

    return (
        <div className="space-y-12">
            <nav aria-label="Project domains" className="flex gap-2 overflow-x-auto p-1 sm:flex-wrap sm:justify-center">
                {["", ...domains].map((name) => (
                    <button
                        key={name}
                        type="button"
                        aria-pressed={domain === name}
                        onClick={() => setDomain(name)}
                        className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                            domain === name
                                ? "bg-cyan-500 text-black"
                                : "bg-white/5 text-white/85 hover:bg-white/10 hover:text-white"
                        }`}
                    >
                        {name || "All"}
                    </button>
                ))}
            </nav>

            {!isFiltered && (
                <section aria-labelledby="featured-projects">
                    <h3 id="featured-projects" className="mb-5 text-2xl font-semibold text-white">Featured projects</h3>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                        {featuredProjects.map((project) => <ProjectCard key={project.slug} project={project} featured />)}
                    </div>
                </section>
            )}

            <section aria-labelledby="browse-projects" className="border-t border-white/15 pt-8">
                <h3 id="browse-projects" className="mb-5 text-2xl font-semibold text-white">Browse projects</h3>
                <div className="flex flex-wrap items-end gap-4">
                    <label className="grid w-full max-w-xs gap-2 text-sm font-medium">
                        Technology
                        <select value={technology} onChange={(event) => setTechnology(event.target.value)} className={filterClass}>
                            <option value="">All technologies</option>
                            {technologies.map((name) => <option key={name}>{name}</option>)}
                        </select>
                    </label>
                    {isFiltered && (
                        <button type="button" onClick={resetFilters}
                            className="min-h-11 justify-self-start rounded-md text-sm text-cyan-300 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300">
                            Reset filters
                        </button>
                    )}
                </div>

                <p role="status" className="mt-4 text-sm text-white/75">
                    {matchingProjects.length === 0
                        ? "No projects match these filters."
                        : `${matchingProjects.length} ${matchingProjects.length === 1 ? "project" : "projects"}`}
                </p>

                <div className="mt-8 space-y-8">
                    {domains.filter((name) => groupedProjects.has(name)).map((name) => (
                        <section key={name} aria-label={name}>
                            <h4 className="mb-3 text-lg font-semibold text-cyan-200">{name}</h4>
                            <div className="grid gap-x-8 md:grid-cols-2">
                                {groupedProjects.get(name).map((project) => (
                                    <ProjectCard key={project.slug} project={project} />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </section>
        </div>
    );
}
