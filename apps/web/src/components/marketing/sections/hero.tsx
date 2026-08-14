"use client";

import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles, Wand2, Mic, Clapperboard, Type } from "lucide-react";
import Link from "next/link";

const floatTransition = (delay: number) => ({
  duration: 5,
  repeat: Infinity,
  repeatType: "mirror" as const,
  ease: "easeInOut" as const,
  delay,
});

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-zinc-950 pt-36 pb-24 md:pt-44 md:pb-32">
      {/* Ambient background glow */}
      <div className="absolute inset-0 z-0">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[140px]" />
        <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-fuchsia-600/10 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <div className="container relative z-10 mx-auto px-4 md:px-6">
        {/* Copy */}
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-zinc-300 backdrop-blur-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            AI-powered short-form video, from idea to export
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="mt-8 text-5xl font-extrabold tracking-tight text-zinc-100 sm:text-6xl md:text-7xl lg:text-[5.5rem] lg:leading-[1.02]"
          >
            Create scroll-stopping
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
              videos with AI.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            className="mt-6 max-w-xl text-lg text-zinc-400 md:text-xl"
          >
            Tasma turns your ideas, media, and a template into a polished
            YouTube Shorts, Reels, or TikTok video &mdash; scripted, voiced,
            and edited by AI in minutes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
            className="mt-10 flex flex-col gap-4 sm:flex-row"
          >
            <Link
              href="/create"
              className="group inline-flex h-12 items-center justify-center rounded-full bg-violet-600 px-8 text-sm font-medium text-white shadow-lg shadow-violet-600/30 transition-colors hover:bg-violet-500"
            >
              Create your video
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/templates"
              className="inline-flex h-12 items-center justify-center rounded-full border border-white/10 bg-white/5 px-8 text-sm font-medium text-zinc-200 backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              <Play className="mr-2 h-4 w-4" />
              Explore templates
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-6 text-xs uppercase tracking-widest text-zinc-600"
          >
            No credit card required &middot; Export in under a minute
          </motion.p>
        </div>

        {/* 3D cinematic composition */}
        <div
          className="relative mx-auto mt-20 h-[420px] max-w-4xl md:h-[540px]"
          style={{ perspective: "1600px" }}
        >
          {/* Center vertical video frame */}
          <motion.div
            initial={{ opacity: 0, y: 40, rotateX: 10 }}
            animate={{ opacity: 1, y: 0, rotateX: 4 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            style={{ transformStyle: "preserve-3d" }}
            className="absolute left-1/2 top-1/2 z-20 w-[220px] -translate-x-1/2 -translate-y-1/2 md:w-[280px]"
          >
            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={floatTransition(0)}
              className="aspect-[9/16] w-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-800 to-zinc-900 shadow-2xl shadow-black/60"
            >
              <div className="flex h-full flex-col justify-between bg-[radial-gradient(circle_at_50%_20%,rgba(139,92,246,0.35),transparent_60%)] p-4">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-black/40 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
                    LIVE PREVIEW
                  </span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <div className="flex flex-1 items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                    <Play className="h-6 w-6 fill-white text-white" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 w-3/4 rounded-full bg-white/20" />
                  <div className="h-1.5 w-1/2 rounded-full bg-white/10" />
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Floating card: AI Script */}
          <motion.div
            initial={{ opacity: 0, x: -40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
            className="absolute left-[2%] top-[8%] z-10 hidden w-52 sm:block md:left-[6%]"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={floatTransition(0.4)}
              className="rounded-xl border border-white/10 bg-zinc-900/80 p-4 shadow-xl shadow-black/40 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-300">
                <Wand2 className="h-3.5 w-3.5" />
                AI Script
              </div>
              <div className="space-y-1.5">
                <div className="h-1.5 w-full rounded-full bg-white/15" />
                <div className="h-1.5 w-4/5 rounded-full bg-white/10" />
                <div className="h-1.5 w-2/3 rounded-full bg-white/10" />
              </div>
            </motion.div>
          </motion.div>

          {/* Floating card: Voice */}
          <motion.div
            initial={{ opacity: 0, x: 40, y: -20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            className="absolute right-[2%] top-[4%] z-10 hidden w-44 sm:block md:right-[8%]"
          >
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={floatTransition(0.8)}
              className="rounded-xl border border-white/10 bg-zinc-900/80 p-4 shadow-xl shadow-black/40 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-blue-300">
                <Mic className="h-3.5 w-3.5" />
                AI Voice
              </div>
              <div className="flex items-end gap-0.5 h-6">
                {[6, 14, 9, 18, 11, 16, 8, 13].map((h, i) => (
                  <div
                    key={i}
                    className="w-1 rounded-full bg-blue-400/60"
                    style={{ height: `${h}px` }}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Floating card: Template thumbnail */}
          <motion.div
            initial={{ opacity: 0, x: -30, y: -10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: "easeOut" }}
            className="absolute bottom-[6%] left-[6%] z-10 hidden w-28 sm:block md:left-[12%]"
          >
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={floatTransition(1.1)}
              className="aspect-[9/16] overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-fuchsia-500/30 to-violet-700/30 shadow-lg shadow-black/40 backdrop-blur-sm"
            >
              <div className="flex h-full items-end p-2">
                <span className="text-[10px] font-medium text-white/90">Motivation</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Floating card: Timeline fragment */}
          <motion.div
            initial={{ opacity: 0, x: 30, y: 30 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: "easeOut" }}
            className="absolute bottom-[2%] right-[4%] z-10 hidden w-56 sm:block md:right-[10%]"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={floatTransition(1.4)}
              className="rounded-xl border border-white/10 bg-zinc-900/80 p-3 shadow-xl shadow-black/40 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-emerald-300">
                <Clapperboard className="h-3.5 w-3.5" />
                Timeline
              </div>
              <div className="flex gap-1">
                <div className="h-6 flex-1 rounded bg-violet-500/40" />
                <div className="h-6 flex-1 rounded bg-blue-500/40" />
                <div className="h-6 flex-1 rounded bg-fuchsia-500/40" />
                <div className="h-6 w-6 rounded bg-white/10" />
              </div>
            </motion.div>
          </motion.div>

          {/* Floating badge: captions */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.9, ease: "easeOut" }}
            className="absolute right-[18%] top-[38%] z-30 hidden md:block"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={floatTransition(0.6)}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-zinc-900/90 px-3 py-1.5 text-xs text-zinc-200 shadow-lg backdrop-blur-md"
            >
              <Type className="h-3.5 w-3.5 text-amber-300" />
              Auto captions
            </motion.div>
          </motion.div>

          {/* Ground glow beneath composition */}
          <div className="absolute bottom-0 left-1/2 h-24 w-[70%] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[80px]" />
        </div>
      </div>
    </section>
  );
}
