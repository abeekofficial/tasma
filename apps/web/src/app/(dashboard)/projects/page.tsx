"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProjectToolbar } from '@/components/workspace/project-toolbar';
import { ProjectCard } from '@/components/workspace/project-card';
import { ProjectListItem } from '@/components/workspace/project-list-item';
import { CreateProjectDialog } from '@/components/workspace/create-project-dialog';
import { ContextMenu } from '@/components/workspace/context-menu';

import { Project } from '@/components/workspace/project-card';

const mockProjects: Project[] = [
  { id: '1', name: 'Neon Cyberpunk Ad', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '00:15:30', fps: 60, resolution: '4K', aiEnhanced: true, pinned: true, teamAvatars: ['/avatars/1.png', '/avatars/2.png'], lastEdited: '2 hours ago' },
  { id: '2', name: 'Product Launch Teaser', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '00:01:45', fps: 30, resolution: '1080p', aiEnhanced: false, pinned: true, teamAvatars: ['/avatars/3.png'], lastEdited: '5 hours ago' },
  { id: '3', name: 'Docuseries Episode 4', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '00:45:00', fps: 24, resolution: '4K', aiEnhanced: true, pinned: false, teamAvatars: ['/avatars/1.png', '/avatars/4.png', '/avatars/5.png'], lastEdited: '1 day ago' },
  { id: '4', name: 'Social Media Shorts', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '00:00:15', fps: 60, resolution: '1080p Vertical', aiEnhanced: true, pinned: false, teamAvatars: ['/avatars/2.png'], lastEdited: '2 days ago' },
  { id: '5', name: 'Corporate Training Q3', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '01:20:00', fps: 30, resolution: '1080p', aiEnhanced: false, pinned: false, teamAvatars: ['/avatars/6.png'], lastEdited: '3 days ago' },
  { id: '6', name: 'Music Video - Starlight', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '00:03:45', fps: 24, resolution: '8K', aiEnhanced: true, pinned: false, teamAvatars: ['/avatars/3.png', '/avatars/7.png'], lastEdited: '4 days ago' },
  { id: '7', name: 'Indie Game Trailer', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '00:02:10', fps: 60, resolution: '4K', aiEnhanced: false, pinned: false, teamAvatars: ['/avatars/1.png', '/avatars/8.png'], lastEdited: '1 week ago' },
  { id: '8', name: 'Wedding Highlight Reel', thumbnail: 'https://images.unsplash.com/photo-1621619856624-42fd193a0661', duration: '00:05:30', fps: 24, resolution: '4K', aiEnhanced: true, pinned: false, teamAvatars: ['/avatars/4.png', '/avatars/5.png'], lastEdited: '2 weeks ago' },
];

export default function ProjectsPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  return (
    <div className="flex-1 flex flex-col h-full bg-background/50 backdrop-blur-xl">
      <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8">
        <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
          {/* Header & Toolbar */}
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground">Projects</h1>
              <p className="text-muted-foreground text-sm mt-1">Manage and collaborate on your video projects.</p>
            </div>
            <ProjectToolbar 
              viewMode={viewMode} 
              onViewModeChange={setViewMode} 
              onCreateProject={() => setIsCreateDialogOpen(true)} 
            />
          </div>

          {/* Project Grid / List */}
          <motion.div 
            layout
            className={
              viewMode === 'grid' 
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" 
                : "flex flex-col gap-3"
            }
          >
            <AnimatePresence mode="popLayout">
              {mockProjects.map((project) => (
                <ContextMenu key={project.id}>
                  <motion.div
                    layout
                    layoutId={`project-${project.id}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                  >
                    {viewMode === 'grid' ? (
                      <ProjectCard project={project} />
                    ) : (
                      <ProjectListItem project={project} />
                    )}
                  </motion.div>
                </ContextMenu>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
      
      <CreateProjectDialog isOpen={isCreateDialogOpen} onClose={() => setIsCreateDialogOpen(false)} />
    </div>
  );
}
