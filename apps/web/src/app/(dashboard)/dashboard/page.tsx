"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Plus, Video, LayoutTemplate, Play, Loader2 } from "lucide-react";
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
      className="space-y-10 pb-12 max-w-6xl mx-auto"
    >
      {/* Top Section */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-zinc-900/40 p-8 rounded-3xl border border-zinc-800/50">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mb-2">
            Welcome back, {data?.user?.name?.split(" ")[0] || "Creator"}!
          </h1>
          <p className="text-zinc-400">Ready to create another viral Short today?</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/create">
            <Button className="gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] py-6 px-6 text-lg rounded-xl">
              <Plus className="w-5 h-5" />
              Create New Short
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Templates Section */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-violet-400" />
            Trending Templates
          </h2>
          <Link href="/templates">
            <Button variant="ghost" className="text-zinc-400 hover:text-zinc-100">Browse all</Button>
          </Link>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-zinc-500" /></div>
        ) : templates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {templates.map((template) => (
              <Card 
                key={template.id} 
                className="group overflow-hidden bg-zinc-900 border-zinc-800 hover:border-violet-500/50 transition-all cursor-pointer flex flex-col"
                onClick={() => router.push(`/create?templateId=${template.id}`)}
              >
                <div className={`aspect-[9/16] ${template.metadata?.color || 'bg-gradient-to-br from-violet-500 to-purple-600'} relative`}>
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
                    <Button variant="secondary" size="sm" className="rounded-full shadow-lg">
                      <Play className="w-3 h-3 mr-2" /> Use
                    </Button>
                  </div>
                </div>
                <CardContent className="p-3 text-center bg-zinc-950 flex-1">
                  <h3 className="font-medium text-zinc-200 truncate">{template.name}</h3>
                  <p className="text-xs text-zinc-500 mt-1">{template.category || 'Shorts'}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-zinc-900/30 rounded-2xl border border-zinc-800/50">
            <p className="text-zinc-400">No templates found.</p>
          </div>
        )}
      </motion.div>

      {/* Projects Section */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-100 flex items-center gap-2">
            <Video className="w-5 h-5 text-emerald-400" />
            Recent Videos
          </h2>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-zinc-500" /></div>
        ) : projects.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {projects.map((project) => (
              <Card key={project.id} className="group overflow-hidden bg-zinc-900/50 border-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer">
                <div className="aspect-video relative overflow-hidden bg-zinc-950 flex items-center justify-center">
                  {project.status === 'COMPLETED' ? (
                    <Video className="w-8 h-8 text-emerald-500 opacity-80" />
                  ) : (
                    <Loader2 className="w-8 h-8 text-violet-500 opacity-80" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
                    <span className="text-sm font-medium text-zinc-100 truncate pr-2">{project.name}</span>
                  </div>
                </div>
                <CardContent className="p-3 bg-zinc-950/50 border-t border-zinc-800/50 flex justify-between items-center">
                  <span className="text-xs text-zinc-400">{project.status}</span>
                  <span className="text-xs text-zinc-500">{new Date(project.updatedAt).toLocaleDateString()}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-zinc-900/30 rounded-2xl border border-zinc-800/50 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-4">
              <Video className="w-8 h-8 text-zinc-500" />
            </div>
            <h3 className="text-lg font-medium text-zinc-200 mb-2">No videos yet</h3>
            <p className="text-zinc-400 mb-6 max-w-md mx-auto">Create your first AI generated YouTube Short from a professional template.</p>
            <Link href="/create">
              <Button variant="outline" className="text-zinc-300">Create Short</Button>
            </Link>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
