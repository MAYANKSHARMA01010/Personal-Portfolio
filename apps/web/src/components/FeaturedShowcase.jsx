"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, AudioLines, CircuitBoard, CloudSun, Code2, Droplets, Radio, ShoppingBag, CalendarDays } from "lucide-react";

const diagrams = {
    "grid-accord": { icon: CloudSun, stages: ["Solar + EV demand", "Building simulation", "Storage policy"] },
    shopsmart: { icon: ShoppingBag, stages: ["Product catalog", "Cart + checkout", "Order fulfillment"] },
    devdesk: { icon: Code2, stages: ["Local workspace", "Scripts + processes", "Logs + requests"] },
    "campus-connect": { icon: CalendarDays, stages: ["Event submission", "Review workflow", "Campus discovery"] },
    aquascope: { icon: Droplets, stages: ["Water telemetry", "Model evaluation", "Quality index"] },
    autoshorts: { icon: AudioLines, stages: ["Long recording", "Clip selection", "Vertical edit"] },
    sysguard: { icon: Radio, stages: ["macOS settings", "Read-only checks", "Audit results"] },
    "systolic-array": { icon: CircuitBoard, stages: ["Matrix inputs", "Processing array", "Testbench output"] },
};

export default function FeaturedShowcase({ projects }) {
    const [active, setActive] = useState(0);
    const reduceMotion = useReducedMotion();
    const project = projects[active];
    const { icon: Icon, stages } = diagrams[project.slug];

    return (
        <section id="selected-work" className="showcase" aria-labelledby="showcase-title">
            <div className="section-heading showcase-heading">
                <h2 id="showcase-title">Selected work</h2>
                <Link href="/universe/projects" className="text-link">
                    All projects <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
            </div>
            <div className="showcase-grid">
                <div className="showcase-index" role="group" aria-label="Choose a featured project">
                    {projects.map(({ slug, title }, index) => (
                        <button key={slug} type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
                            <span className="index-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                            <span>{title}</span>
                            <ArrowRight size={15} aria-hidden="true" />
                        </button>
                    ))}
                </div>
                <div className="showcase-plate">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.article
                            className="showcase-panel"
                            key={project.slug}
                            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={reduceMotion ? undefined : { opacity: 0, x: -8 }}
                            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="showcase-figure" aria-label={`Project flow: ${stages.join(" to ")}`}>
                                <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
                                <ol>
                                    {stages.map((stage, index) => (
                                        <li key={stage} style={{ "--stage": index }}>
                                            <span aria-hidden="true" />
                                            {stage}
                                        </li>
                                    ))}
                                </ol>
                            </div>
                            <div className="showcase-caption" aria-live="polite">
                                <div>
                                    <h3>{project.title}</h3>
                                    <p className="showcase-domain">{project.domain}</p>
                                    <p>{project.shortDesc}</p>
                                </div>
                                <Link href={`/project/${project.slug}`} className="button button-inverse">
                                    View project <ArrowUpRight size={16} aria-hidden="true" />
                                </Link>
                            </div>
                        </motion.article>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
}
