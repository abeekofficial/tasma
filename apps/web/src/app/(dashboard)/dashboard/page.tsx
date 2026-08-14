"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Plus, Video, LayoutTemplate, Play, Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } as any }
};

export default function DashboardPage() {
  const { data } = useSession();
  const router = useRouter();
  
  const [projects, setProjects] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [projectsRes, templatesRes] = await Promise.all([
          api.get('/projects').catch(() => ({ data: { success: false } })),
          api.get('/templates?isPublic=true').catch(() => ({ data: { success: false } }))
        ]);

        if (projectsRes.data?.success && Array.isArray(projectsRes.data.data)) {
          setProjects(projectsRes.data.data.slice(0, 4)); // top 4 recent
        }
        
        if (templatesRes.data?.success && Array.isArray(templatesRes.data.data?.data)) {
          setTemplates(templatesRes.data.data.data.slice(0, 4)); // top 4 templates
        }
      } catch (err) {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-10 pb-12 max-w-6xl mx-auto relative"
    >
      {/* Decorative Glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Top Section */}
      <motion.div variants={itemVariants} className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-zinc-900/60 backdrop-blur-xl p-10 rounded-3xl border border-zinc-800/80 shadow-2xl overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative z-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-white mb-2 flex items-center gap-3">
            Welcome, {data?.user?.name?.split(" ")[0] || "Creator"}
            <Sparkles className="w-6 h-6 text-violet-400 animate-pulse" />
          </h1>
          <p className="text-zinc-400 text-lg">Ready to generate your next viral masterpiece?</p>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <Link href="/create">
            <Button className="group relative overflow-hidden gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-[0_0_30px_rgba(139,92,246,0.4)] py-7 px-8 text-lg rounded-2xl hover:scale-105 transition-all duration-300 border border-white/10">
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
              <span className="font-semibold">Create New Short</span>
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Templates Section */}
      <motion.div variants={itemVariants} className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-3">
            <LayoutTemplate className="w-6 h-6 text-violet-400" />
            Featured Templates
          </h2>
          <Link href="/templates">
            <Button variant="ghost" className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50 rounded-xl">View all <span className="ml-2">→</span></Button>
          </Link>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-violet-500" /></div>
        ) : templates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((template) => (
              <Card 
                key={template.id} 
                className="group relative overflow-hidden bg-zinc-900 border-zinc-800/80 hover:border-violet-500/50 hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.15)] hover:-translate-y-2 transition-all duration-300 cursor-pointer flex flex-col rounded-2xl"
                onClick={() => router.push(`/create?templateId=${template.id}`)}
              >
                <div className={`aspect-[9/16] ${template.metadata?.color || 'bg-gradient-to-br from-violet-600/80 to-indigo-900/80'} relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/40 backdrop-blur-sm z-10 scale-95 group-hover:scale-100">
                    <Button variant="secondary" size="lg" className="rounded-full shadow-2xl bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 backdrop-blur-md font-medium">
                      <Play className="w-4 h-4 mr-2" /> Preview
                    </Button>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 z-0">
                    <span className="inline-block px-2.5 py-1 bg-black/50 backdrop-blur-md rounded-lg text-[10px] font-bold text-violet-300 uppercase tracking-wider mb-2 border border-white/10">
                      {template.category || 'Shorts'}
                    </span>
                    <h3 className="font-bold text-white text-lg leading-tight truncate drop-shadow-md">{template.name}</h3>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-zinc-900/30 rounded-3xl border border-zinc-800/50 backdrop-blur-sm">
            <p className="text-zinc-400">No templates found.</p>
          </div>
        )}
      </motion.div>

      {/* Projects Section */}
      <motion.div variants={itemVariants} className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-3">
            <Video className="w-6 h-6 text-emerald-400" />
            Recent Generations
          </h2>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-emerald-500" /></div>
        ) : projects.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="group overflow-hidden bg-zinc-900/60 border-zinc-800/80 hover:border-emerald-500/30 hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.1)] hover:-translate-y-1 transition-all duration-300 cursor-pointer rounded-2xl">
                <div className="aspect-video relative overflow-hidden bg-zinc-950 flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-br from-zinc-800/50 to-zinc-900/50" />
                  {project.status === 'COMPLETED' ? (
                    <Video className="w-10 h-10 text-emerald-500/50 group-hover:scale-110 transition-transform duration-500 z-10" />
                  ) : (
                    <Loader2 className="w-10 h-10 text-violet-500/50 animate-spin z-10" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent z-10" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-col z-20">
                    <span className="text-sm font-semibold text-white truncate drop-shadow-md">{project.name}</span>
                  </div>
                </div>
                <CardContent className="p-4 bg-zinc-950/80 border-t border-zinc-800/50 flex justify-between items-center backdrop-blur-sm">
                  <span className={`text-xs font-medium px-2 py-1 rounded-md ${project.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                    {project.status}
                  </span>
                  <span className="text-xs text-zinc-500 font-medium">{new Date(project.updatedAt).toLocaleDateString()}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-16 text-center bg-zinc-900/40 rounded-3xl border border-zinc-800/60 backdrop-blur-md flex flex-col items-center justify-center shadow-xl">
            <div className="w-20 h-20 bg-zinc-800/50 rounded-2xl flex items-center justify-center mb-6 border border-zinc-700/50 shadow-inner">
              <Video className="w-10 h-10 text-zinc-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Your Studio is Empty</h3>
            <p className="text-zinc-400 mb-8 max-w-sm mx-auto leading-relaxed">It's time to bring your ideas to life. Use our AI templates to generate your first professional YouTube Short.</p>
            <Link href="/create">
              <Button className="bg-white text-black hover:bg-zinc-200 shadow-lg px-8 py-6 rounded-xl font-semibold text-base transition-all hover:scale-105">
                <Plus className="w-5 h-5 mr-2" /> Start Creating
              </Button>
            </Link>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
