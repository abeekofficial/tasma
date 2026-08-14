"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

export function Navbar() {
  const { scrollY } = useScroll();
  const backgroundOpacity = useTransform(scrollY, [0, 120], [0.5, 0.92]);

  return (
    <motion.header
      style={{ backgroundColor: useTransform(backgroundOpacity, (o) => `rgba(9, 9, 11, ${o})`) }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 backdrop-blur-md transition-shadow"
    >
      <nav className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-violet-500" />
            <span className="text-xl font-bold text-zinc-100">Tasma</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-6 text-sm text-zinc-300">
            <Link href="#features" className="hover:text-zinc-100 transition-colors">Features</Link>
            <Link href="/templates" className="hover:text-zinc-100 transition-colors">Templates</Link>
            <Link href="#workflow" className="hover:text-zinc-100 transition-colors">Workflow</Link>
            <Link href="#pricing" className="hover:text-zinc-100 transition-colors">Pricing</Link>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="hidden sm:block text-sm text-zinc-300 hover:text-zinc-100 transition-colors">
            Log in
          </Link>
          <Link href="/create">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button className="bg-violet-600 hover:bg-violet-500 text-white rounded-full px-6">
                Create Video
              </Button>
            </motion.div>
          </Link>
        </div>
      </nav>
    </motion.header>
  );
}
