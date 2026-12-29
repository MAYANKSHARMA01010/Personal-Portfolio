import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Download } from "lucide-react";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="relative w-full min-h-screen bg-black text-white overflow-hidden">
      <div className="fixed inset-0 z-0">
        <video
          src="/HomeSectionBG_Video.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" />
      </div>

      <main id="main-content" className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 border-b border-white/10 pb-5">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-cyan-300 font-medium transition"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/50 text-cyan-300 hover:bg-cyan-500 hover:text-black font-medium transition"
          >
            Mayank Express
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-10 items-center bg-white/5 border border-white/10 rounded-3xl p-7 md:p-10 backdrop-blur-md shadow-2xl">
          <div className="relative mx-auto md:mx-0 w-64 h-72 md:w-[300px] md:h-[360px] rounded-2xl overflow-hidden border-2 border-cyan-400/70 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <Image
              src="/ProfilePhoto.jpeg"
              alt="Mayank Sharma"
              fill
              sizes="(max-width: 768px) 256px, 300px"
              className="object-cover"
              priority
            />
          </div>

          <div>
            <p className="text-sm font-mono uppercase tracking-widest text-cyan-400 mb-2">
              About Me
            </p>
            <h1 className="text-4xl md:text-5xl font-bold mb-5">
              Mayank <span className="text-cyan-400">Sharma</span>
            </h1>
            <p className="text-white/85 leading-relaxed mb-4">
              I’m a freelance software developer at KraftlyWebStudio and an Artificial
              Intelligence student at Newton School of Technology, Rishihood University.
            </p>
            <p className="text-white/75 leading-relaxed mb-8">
              My work spans web and mobile applications, developer tooling, machine learning,
              and open source. I’ve built client integrations and deployment workflows, and
              contributed to projects including JupyterLab and Meshery.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/universe/experience"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-cyan-500/90 hover:bg-cyan-400 text-black font-semibold shadow-lg transition hover:scale-105"
              >
                Explore Experience
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href="/MayankSharmaResume.pdf"
                download
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border-2 border-cyan-500 text-cyan-400 hover:bg-cyan-500 hover:text-black font-semibold shadow-lg transition hover:scale-105"
              >
                Download Résumé
                <Download className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
