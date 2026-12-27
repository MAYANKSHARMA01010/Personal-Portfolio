"use client";

import React from "react";
import { motion } from "framer-motion";

export default function ExperienceData() {
  const experiences = [
    {
      role: "Freelance Developer",
      company: "KraftlyWebStudio",
      date: "Dec 2025 – Present",
      location: "Remote",
      highlights: [
        "Built websites and web applications for clients across India, from gathering requirements through testing and deployment.",
        "Connected content management systems, shipping APIs, and other services to automate client workflows.",
        "Diagnosed production issues, implemented client feedback, and automated builds, tests, and deployments.",
      ],
    },
    {
      role: "Software Developer Intern",
      company: "Plugseal Innovation Services Pvt. Ltd.",
      date: "Apr – Jul 2025",
      location: "Remote",
      highlights: [
        "Built React features, REST APIs, and database-backed workflows for e-commerce and learning applications.",
        "Integrated Zoho, Strapi CMS, and Shiprocket into client applications.",
        "Reproduced API issues in Postman, verified fixes, and supported builds and releases.",
      ],
    },
  ];

  return (
    <div className="w-full h-full overflow-y-auto pr-2 custom-scrollbar pl-4">
      <div className="relative border-l-2 border-white/10 space-y-12">
        {experiences.map((exp, i) => (
          <motion.div
            key={exp.company}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="relative pl-8"
          >
            <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-black border-4 border-cyan-400" />

            <div className="flex flex-col gap-2">
              <div>
                <h3 className="text-xl font-bold text-white">{exp.role}</h3>
                <p className="text-cyan-400 font-medium">
                  {exp.company} <span className="text-white/40">•</span>{" "}
                  <span className="text-white/60">{exp.location}</span>
                </p>
                <p className="text-sm text-white/75 mt-1">{exp.date}</p>
              </div>
              <ul className="mt-2 list-disc space-y-2 rounded-xl border border-white/10 bg-white/5 py-4 pl-7 pr-4 leading-relaxed text-white/85">
                {exp.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
