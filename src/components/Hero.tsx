"use client";

import Image from "next/image";
import { ArrowRight, CheckCircle2, FileText } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "./ui/Button";

export function Hero() {
  const gridStyle: React.CSSProperties = {
    backgroundImage:
      "linear-gradient(rgba(54,54,54,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(54,54,54,0.25) 1px, transparent 1px)",
    backgroundSize: "60px 60px",
    maskImage: "radial-gradient(ellipse 85% 75% at 50% 50%, black 30%, transparent 85%)",
    WebkitMaskImage: "radial-gradient(ellipse 85% 75% at 50% 50%, black 30%, transparent 85%)",
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  } as const;

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.98, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 1.0,
        ease: [0.16, 1, 0.3, 1],
        delay: 0.55,
      },
    },
  } as const;

  const topBadgeVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 10 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: 0.75,
      },
    },
  } as const;

  const bottomBadgeVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 10 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay: 0.85,
      },
    },
  } as const;

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-[100px] md:pt-[120px] lg:pt-[150px] pb-[80px] md:pb-[100px] lg:pb-[120px] overflow-hidden bg-black">
      {/* Background grid */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={gridStyle}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      />

      {/* Decorative slow-pulsing glows */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-storm pointer-events-none blur-[120px]"
        animate={{
          scale: [1, 1.06, 1],
          opacity: [0.02, 0.04, 0.02],
        }}
        transition={{
          repeat: Infinity,
          duration: 10,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-rhine pointer-events-none blur-[100px]"
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.02, 0.05, 0.02],
        }}
        transition={{
          repeat: Infinity,
          duration: 12,
          ease: "easeInOut",
          delay: 1,
        }}
      />

      {/* Floating decorative shapes */}
      <div className="absolute top-32 right-[15%] w-3 h-3 rounded-full bg-storm/20 float-slow hidden lg:block" />
      <div className="absolute top-48 left-[10%] w-2 h-2 rounded-full bg-rhine/30 float-med hidden lg:block" />
      <div className="absolute bottom-40 right-[25%] w-4 h-4 rounded-sm bg-storm/10 rotate-45 float-fast hidden lg:block" />

      <div className="w-full max-w-[1440px] !mx-auto !px-6 md:!px-8 lg:!px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] lg:grid-cols-[45fr_55fr] gap-16 lg:gap-24 items-center">

          {/* ── Left Content ── */}
          <motion.div
            className="w-full flex flex-col items-start"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Badge */}
            <motion.div
              className="inline-flex items-center gap-2 !px-[12px] !py-[6px] rounded-full bg-storm/10 border border-storm/15 !mb-[24px]"
              variants={itemVariants}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-storm animate-pulse" />
              <span className="text-storm text-xs font-medium tracking-wide">Now accepting projects</span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight !mb-6 text-[#E8E4E2]"
              variants={itemVariants}
            >
              <span className="block md:inline whitespace-nowrap">Build Your Resume.</span><br className="hidden lg:inline" />{" "}
              <span className="text-gradient">We&apos;ll Handle the</span><br className="hidden lg:inline" />{" "}
              <span className="text-gradient">Projects.</span>
            </motion.h1>

            {/* Description */}
            <motion.p
              className="text-rhine text-base sm:text-lg leading-relaxed !mb-8 max-w-md"
              variants={itemVariants}
            >
              Real-world mini projects delivered with clean code, proper documentation, and guided walkthroughs — so you can focus on learning, not scrambling.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto !mb-10"
              variants={itemVariants}
            >
              <Button variant="primary" size="lg" href="/#projects" className="group w-full sm:w-auto !h-[49.6px] !px-7 !py-3.5 rounded-xl text-sm font-semibold gap-2">
                Browse Projects
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>

              <Button variant="secondary" size="lg" href="/#pricing" className="w-full sm:w-auto !h-[49.6px] !px-7 !py-3.5 rounded-xl text-sm font-semibold">
                View Pricing
              </Button>
            </motion.div>

          </motion.div>

          {/* ── Right Visual ── */}
          <div className="hidden md:flex relative w-full mt-0 items-center justify-center">
            <motion.div
              className="relative w-full max-w-[420px] h-[240px] sm:h-[280px] md:h-[320px] lg:h-[360px]"
              variants={cardVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Main premium visual card */}
              <div
                className="relative w-full h-full rounded-[24px] overflow-hidden border border-dgrey/30 bg-thamar shadow-[0_0_80px_-20px_rgba(147,138,135,0.18)]"
              >
                {/* Workspace image */}
                <div className="relative w-full h-full">
                  <Image
                    src="/hero_workspace.jpeg"
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 420px"
                    className="object-cover opacity-60"
                    alt="Developer workspace"
                    priority
                  />
                </div>
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-thamar via-thamar/30 to-transparent" />

                {/* Code overlay */}
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="bg-angst/90 backdrop-blur-md rounded-2xl p-5 border border-dgrey/30 shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
                    {/* Title bar dots */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                      <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
                      <span className="ml-auto text-[10px] text-rhine font-mono">project.ts</span>
                    </div>
                    {/* Code */}
                    <pre className="text-xs font-mono leading-relaxed text-[#938A87]">
                      <span className="text-rhine">const</span>{" "}
                      <span className="text-storm">project</span> = {"{"}{"\n"}
                      {"  "}<span className="text-rhine">name</span>:{" "}
                      <span className="text-green-400/70">&quot;CareQueue&quot;</span>,{"\n"}
                      {"  "}<span className="text-rhine">stack</span>: [
                      <span className="text-green-400/70">&quot;React&quot;</span>,{" "}
                      <span className="text-green-400/70">&quot;Node&quot;</span>],{"\n"}
                      {"  "}<span className="text-rhine">status</span>:{" "}
                      <span className="text-green-400/70">&quot;ready to ship&quot;</span> ✨{"\n"}
                      {"}"};
                    </pre>
                  </div>
                </div>
              </div>

              {/* Floating badge 1 — top-right */}
              <motion.div
                className="absolute -top-4 -right-4 md:-top-6 md:-right-6 z-20"
                variants={topBadgeVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.div
                  animate={{ y: [-3, 3, -3] }}
                  transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                  className="bg-thamar border border-dgrey/45 rounded-xl px-4 py-2.5 shadow-[0_12px_24px_rgba(0,0,0,0.3)] backdrop-blur-sm"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    <span className="text-xs font-medium text-white">Code Reviewed</span>
                  </div>
                </motion.div>
              </motion.div>

              {/* Floating badge 2 — bottom-left */}
              <motion.div
                className="absolute -bottom-4 -left-4 md:-bottom-6 md:-left-6 z-20"
                variants={bottomBadgeVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.div
                  animate={{ y: [3, -3, 3] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.5 }}
                  className="bg-thamar border border-dgrey/45 rounded-xl px-4 py-2.5 shadow-[0_12px_24px_rgba(0,0,0,0.3)] backdrop-blur-sm"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-storm" />
                    <span className="text-xs font-medium text-white">Docs Included</span>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
