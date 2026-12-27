const achievements = [
    {
        title: "WorldQuant Challenge Gold",
        issuer: "WorldQuant BRAIN",
        date: { label: "October 2026", value: "2026-10" },
        description: "Reached Gold in the WorldQuant Challenge and currently work as a WorldQuant BRAIN Research Consultant.",
    },
    {
        title: "Linux Foundation LFX Mentorship",
        issuer: "Magma Core",
        description: "Joined the Linux Foundation’s LFX Mentorship program as a mentee with Magma Core.",
    },
    {
        title: "Coding milestones",
        issuer: "CodeChef and LeetCode",
        description: "Earned CodeChef’s 50-day Gold Streak and Silver Problem Solver badges, and the 100 Days Badge on LeetCode.",
        link: { label: "CodeChef profile", href: "https://www.codechef.com/users/tiku_badmosh" },
    },
    {
        title: "Open-source contributions",
        issuer: "JupyterLab, Meshery, and Layer5",
        description: "Contributed fixes and documentation to open-source developer tools, including a file-browser rename fix in JupyterLab.",
        link: { label: "View the merged JupyterLab fix", href: "https://github.com/jupyterlab/jupyterlab/pull/20603" },
    },
];

export default function AchievementsData() {
    return (
        <ul className="divide-y divide-white/15">
            {achievements.map(({ title, issuer, date, description, link }) => (
                <li key={title} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h3 className="text-xl font-semibold text-white">{title}</h3>
                        {date && <time dateTime={date.value} className="text-sm text-white/75">{date.label}</time>}
                    </div>
                    <p className="mt-1 text-sm font-medium text-cyan-200">{issuer}</p>
                    <p className="mt-2 max-w-prose leading-relaxed text-white/85">{description}</p>
                    {link && (
                        <a href={link.href} target="_blank" rel="noopener noreferrer"
                            className="mt-1 inline-flex min-h-11 items-center rounded-sm text-sm text-cyan-300 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300">
                            {link.label}
                        </a>
                    )}
                </li>
            ))}
        </ul>
    );
}
