'use client';

import React, { useState } from 'react';
import { Search, Star, Copy, Play, TrendingUp } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SkeletonCard } from '@/components/ui/skeleton';

import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

const CATEGORIES = ['All', 'Motivation', 'Facts', 'Story', 'News', 'Education', 'Business', 'Islamic', 'General Shorts'];

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  isPublic: boolean;
  metadata?: {
    platform?: string;
    color?: string;
    rating?: number;
    uses?: string;
  };
}

export default function TemplatesPage() {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<Template[]>([]);
  const router = useRouter();

  React.useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoading(true);
        const res = await api.get('/templates?isPublic=true');
        if (res.data?.success && Array.isArray(res.data.data?.data)) {
          setTemplates(res.data.data.data);
        }
      } catch (err) {
        toast.error('Failed to load templates');
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeTab === 'All' || t.category === activeTab;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col h-full space-y-10 animate-fade-in pb-12 relative max-w-7xl mx-auto">
      {/* Glow background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div>
        <h1 className="text-4xl font-extrabold text-white tracking-tight mb-3">Templates</h1>
        <p className="text-lg text-zinc-400 max-w-2xl">Jumpstart your creative process with our premium AI-generated video templates designed specifically for YouTube Shorts.</p>
      </div>

      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-zinc-400 group-hover:text-violet-400 transition-colors" />
          <Input 
            placeholder="Search templates for any style or platform..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-14 py-7 text-lg bg-zinc-900/80 backdrop-blur-md border-zinc-800/80 rounded-2xl w-full max-w-3xl focus-visible:ring-violet-500/50 shadow-xl"
          />
        </div>
      </div>

      {!search && activeTab === 'All' && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-violet-500/10 rounded-lg border border-violet-500/20">
              <TrendingUp className="w-6 h-6 text-violet-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Featured & Trending</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="group relative overflow-hidden bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-3xl flex h-72 shadow-2xl hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.2)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-1/2 bg-gradient-to-br from-violet-600 to-purple-900 relative overflow-hidden">
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-50" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/40 backdrop-blur-sm z-10 scale-95 group-hover:scale-100">
                  <Button variant="secondary" className="rounded-full shadow-2xl bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 backdrop-blur-md font-medium px-6 py-5 text-lg">
                    <Play className="w-5 h-5 mr-3" /> Preview
                  </Button>
                </div>
              </div>
              <div className="w-1/2 p-8 flex flex-col justify-center relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-[40px] pointer-events-none" />
                <Badge variant="default" className="w-fit mb-4 bg-violet-500/20 text-violet-300 border border-violet-500/30 px-3 py-1">🔥 New Trending</Badge>
                <h3 className="text-3xl font-extrabold text-white mb-3">Dynamic Storyteller</h3>
                <p className="text-zinc-400 text-sm mb-8 leading-relaxed">Perfect for Reddit stories with dynamic auto-captions and background gameplay.</p>
                <Button className="w-full bg-white text-black hover:bg-zinc-200 shadow-lg py-6 rounded-xl font-semibold text-base transition-transform hover:scale-[1.02]" onClick={() => router.push('/create?templateId=trending')}>Use Template</Button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="flex-1 mt-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} variant="pill" className="w-full">
          <div className="overflow-x-auto pb-4 scrollbar-none mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
            <TabsList className="bg-transparent border-none p-0 inline-flex min-w-max gap-3">
              {CATEGORIES.map(category => (
                <TabsTrigger 
                  key={category} 
                  value={category}
                  className="rounded-xl px-6 py-3 text-sm font-medium data-[state=active]:bg-violet-600 data-[state=active]:text-white bg-zinc-900/80 border border-zinc-800/80 hover:border-zinc-700 transition-all shadow-sm data-[state=active]:shadow-[0_0_20px_rgba(139,92,246,0.3)] data-[state=active]:scale-105"
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value={activeTab} className="mt-4 outline-none">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => <SkeletonCard key={i} className="h-80 rounded-3xl" />)}
              </div>
            ) : filteredTemplates.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredTemplates.map(template => (
                  <div key={template.id} className="group relative bg-zinc-900/60 backdrop-blur-xl rounded-3xl border border-zinc-800/80 overflow-hidden hover:border-violet-500/50 transition-all duration-300 flex flex-col hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.15)] hover:-translate-y-2">
                    <div className={`h-48 bg-gradient-to-br ${template.metadata?.color || 'from-violet-600 to-indigo-900'} relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-black/20" />
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-50" />
                      <div className="absolute top-4 right-4 z-20">
                        <Badge className="bg-black/50 backdrop-blur-md text-white border border-white/10 shadow-lg px-3 py-1 font-semibold">{template.metadata?.platform || 'Shorts'}</Badge>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/40 backdrop-blur-sm z-10 scale-95 group-hover:scale-100">
                        <Button variant="secondary" size="lg" className="rounded-full shadow-2xl bg-white/10 hover:bg-white text-white hover:text-black border border-white/20 backdrop-blur-md font-medium">
                          <Play className="w-4 h-4 mr-2" /> Preview
                        </Button>
                      </div>
                    </div>
                    <div className="p-5 flex flex-col flex-1 relative z-20 bg-zinc-950/80">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-white truncate pr-2 drop-shadow-sm">{template.name}</h3>
                      </div>
                      <p className="text-sm font-medium text-violet-400 mb-5">{template.category || 'General'}</p>
                      
                      <div className="mt-auto flex items-center justify-between text-sm text-zinc-400 mb-5 font-medium">
                        <div className="flex items-center bg-zinc-900 px-2 py-1 rounded-md border border-zinc-800">
                          <Star className="w-4 h-4 text-amber-500 mr-1.5 fill-amber-500" />
                          {template.metadata?.rating || 4.8}
                        </div>
                        <div className="flex items-center bg-zinc-900 px-2 py-1 rounded-md border border-zinc-800">
                          <Copy className="w-4 h-4 mr-1.5 text-zinc-500" />
                          {template.metadata?.uses || '10k+'} uses
                        </div>
                      </div>
                      
                      <Button 
                        variant="primary" 
                        className="w-full bg-zinc-800 hover:bg-violet-600 text-white border border-zinc-700 hover:border-violet-500 transition-all duration-300 shadow-sm rounded-xl py-6 font-semibold"
                        onClick={() => router.push(`/create?templateId=${template.id}`)}
                      >
                        Use Template
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-24 text-center bg-zinc-900/30 rounded-3xl border border-zinc-800/50 backdrop-blur-sm">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-zinc-800/50 border border-zinc-700/50 mb-6 shadow-inner">
                  <Search className="w-10 h-10 text-zinc-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">No templates found</h3>
                <p className="text-lg text-zinc-400 max-w-sm mx-auto">Try adjusting your search terms or category filters to find what you're looking for.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
