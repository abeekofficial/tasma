"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowRight, 
  ArrowLeft, 
  LayoutTemplate, 
  Wand2, 
  Image as ImageIcon, 
  Mic, 
  Type, 
  Play, 
  Video, 
  Download,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { UploadZone } from "@/components/media/upload-zone";
import { VideoPreview } from "@/components/editor/preview/video-preview";
import { EditorProvider } from "@/hooks/use-editor-state";

interface Template {
  id: string;
  name: string;
  metadata?: {
    color?: string;
  };
}

const STEPS = [
  { id: "template", title: "Template", icon: LayoutTemplate },
  { id: "content", title: "Content", icon: Wand2 },
  { id: "media", title: "Media", icon: ImageIcon },
  { id: "voice", title: "Voice", icon: Mic },
  { id: "render", title: "Generate", icon: Video },
];

export default function CreateShortWizard() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  
  // Form State
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
  const [selectedVoice, setSelectedVoice] = useState<string>("adam");

  const [templates, setTemplates] = useState<Template[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);

  React.useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoadingTemplates(true);
        const res = await api.get('/templates?isPublic=true');
        if (res.data?.success && Array.isArray(res.data.data?.data)) {
          setTemplates(res.data.data.data);
        }
      } catch (err) {
        toast.error('Failed to load templates');
      } finally {
        setLoadingTemplates(false);
      }
    };
    fetchTemplates();
  }, []);

  const [input, setInput] = useState("");
  const [script, setScript] = useState<any>(null); // Structured JSON script
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  
  // Generation State
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);

  // Restore Render State on Mount
  React.useEffect(() => {
    const checkActiveJobs = async () => {
      try {
        const res = await api.get('/render-queue/jobs?limit=1');
        if (res.data?.success && res.data.data?.data?.length > 0) {
          const latestJob = res.data.data.data[0];
          if (['QUEUED', 'PROCESSING', 'ASSIGNED'].includes(latestJob.status)) {
            setCurrentStep(4);
            setIsGeneratingVideo(true);
            setRenderProgress(latestJob.progress || 10);
            setActiveJobId(latestJob.id);
            connectWebSocket(latestJob.id);
          } else if (latestJob.status === 'COMPLETED') {
            setCurrentStep(4);
            setRenderProgress(100);
            setIsGeneratingVideo(false);
            setVideoUrl(`/renders/${latestJob.id}.mp4`);
          }
        }
      } catch (err) {
        console.error("Failed to recover active jobs", err);
      }
    };
    checkActiveJobs();
  }, []);

  const connectWebSocket = (jobId: string) => {
    const wsUrl = process.env.NEXT_PUBLIC_API_URL?.replace('http', 'ws') || 'ws://localhost:3000';
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'SUBSCRIBE',
        payload: { channel: `job:${jobId}` }
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'WORKER_EVENT') {
          const payload = data.payload;
          if (payload.type === 'JOB_PROGRESS') {
            const progress = payload.data?.progress || 0;
            setRenderProgress(Math.floor(70 + (progress * 0.29)));
          } else if (payload.type === 'JOB_COMPLETED') {
            const url = payload.data?.url || "https://example.com/rendered-video.mp4";
            const finalUrl = url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}${url}`;
            setVideoUrl(finalUrl);
            setIsGeneratingVideo(false);
            setRenderProgress(100);
            ws.close();
            toast.success("Video generated successfully!");
          } else if (payload.type === 'WORKER_FAILED' || payload.type === 'JOB_FAILED') {
            ws.close();
            setIsGeneratingVideo(false);
            toast.error(payload.data?.reason || payload.data?.errorMessage || "Render failed during execution");
          }
        }
      } catch (e) {
        console.error('WS parsing error', e);
      }
    };

    ws.onerror = (err) => {
      console.error("WS error:", err);
      toast.error("Live connection lost. Please refresh to check status.");
    };

    ws.onclose = () => {
      // If we are still generating and socket closes unexpectedly
      if (isGeneratingVideo) {
        console.log("WebSocket disconnected.");
      }
    };
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep((prev) => prev - 1);
  };

  const generateScript = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!input) return toast.error("Please enter a topic");
    
    setIsGeneratingScript(true);
    try {
      const res = await api.post("/ai/generate-script", {
        topic: input,
        length: "short",
        tone: "engaging",
        provider: "gemini",
        modelName: "gemini-1.5-flash",
      });
      if (res) {
        // Fallback for fullScript if the model omitted it
        if (!res.fullScript && res.scenes) {
          res.fullScript = res.scenes.map((s: any) => s.narration).join(" ");
        }
        setScript(res);
        toast.success("Script generated!");
      }
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || "Failed to generate script";
      toast.error(msg);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const generateVoice = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!script?.fullScript) return toast.error("Please generate a script first");
    
    setIsGeneratingVoice(true);
    setVoiceUrl(null);
    try {
      const res = await fetch("/api/v1/ai/generate-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: script.fullScript,
          voiceId: selectedVoice, // assuming the IDs match ElevenLabs ones in real app, we will use mock IDs for now or a valid one
        })
      });
      
      if (!res.ok) {
        throw new Error("Failed to generate voice");
      }
      
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setVoiceUrl(url);
      toast.success("Voiceover generated!");
    } catch (err: any) {
      const msg = err.message || "Voice generation failed";
      toast.error(msg);
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const generateVideo = async () => {
    if (isGeneratingVideo) return; // Prevent duplicate submissions
    setIsGeneratingVideo(true);
    setRenderProgress(10);
    
    try {
      // 1. Get user's first organization/workspace
      const orgsRes = await api.get('/organizations');
      if (!orgsRes.data?.success || !orgsRes.data.data.length) {
        throw new Error("No organization found to create a project in");
      }
      const workspaceId = orgsRes.data.data[0].id;
      setRenderProgress(20);

      // 2. Create Project
      const projectRes = await api.post('/projects', {
        workspaceId,
        name: script?.title || "AI Generated Short",
        slug: `short-${Date.now()}`,
        status: "DRAFT",
        platform: "YOUTUBE_SHORTS"
      });
      if (!projectRes.data?.success) {
        throw new Error("Failed to create project");
      }
      const projectId = projectRes.data.data.id;
      setRenderProgress(40);

      // 3. Submit to Render Queue
      const renderRes = await api.post('/render-queue/jobs', {
        projectId,
        type: 'EXPORT',
        priority: 'NORMAL'
      });
      if (!renderRes.data?.success) {
        throw new Error("Failed to submit render job");
      }
      setRenderProgress(70);

      const jobId = renderRes.data.data.id;
      setActiveJobId(jobId);

      // 4. Connect to WS to get real progress
      connectWebSocket(jobId);

    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || "Render failed";
      toast.error(msg);
      setIsGeneratingVideo(false);
    }
    // Note: We do NOT set isGeneratingVideo(false) here on success,
    // because the WebSocket is still tracking progress.
    // connectWebSocket will handle resetting it upon COMPLETED or FAILED.
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Template
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {loadingTemplates ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-zinc-500" /></div>
            ) : (
              templates.map((tmpl) => (
                <Card 
                  key={tmpl.id}
                  className={`cursor-pointer transition-all ${selectedTemplate === tmpl.id ? 'border-violet-500 bg-violet-500/10' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'}`}
                  onClick={() => setSelectedTemplate(tmpl.id)}
                >
                  <div className={`aspect-[9/16] ${tmpl.metadata?.color || 'bg-zinc-950'} rounded-t-lg relative flex items-center justify-center`}>
                    <Video className="w-8 h-8 text-zinc-700" />
                    {selectedTemplate === tmpl.id && (
                      <div className="absolute top-2 right-2 bg-violet-500 rounded-full p-1">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3 text-center">
                    <h3 className="font-medium text-zinc-200">{tmpl.name}</h3>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        );

      case 1: // Content
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">What is this Short about?</label>
              <Input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g., Top 3 stoic quotes for daily life"
                className="bg-zinc-900 border-zinc-800"
              />
            </div>
            
            <Button 
              onClick={generateScript} 
              disabled={!input || isGeneratingScript}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white"
            >
              {isGeneratingScript ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
              Generate AI Script
            </Button>

            {script && (
              <div className="animate-fade-in space-y-4">
                <label className="block text-sm font-medium text-zinc-300">Review & Edit Script</label>
                <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-4">
                  <h3 className="font-bold text-zinc-100">{script.title}</h3>
                  <div className="text-sm text-zinc-400 italic">Hook: {script.hook}</div>
                  <div className="space-y-4">
                    {script.scenes?.map((scene: any, idx: number) => (
                      <div key={idx} className="bg-zinc-900 p-3 rounded-lg border border-zinc-800/50">
                        <div className="text-xs text-violet-400 font-semibold mb-1">Scene {scene.order} ({scene.duration}s)</div>
                        <div className="text-zinc-300 text-sm mb-2 font-medium">"{scene.narration}"</div>
                        <div className="text-zinc-500 text-xs flex items-center"><ImageIcon className="w-3 h-3 mr-1"/> {scene.visualSuggestion}</div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {script.suggestedHashtags?.map((tag: string, i: number) => (
                      <span key={i} className="text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 2: // Media
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-zinc-200 mb-2">Upload Custom Media</h3>
              <p className="text-zinc-500 mb-6 max-w-sm mx-auto">
                Your selected template already includes high-quality background footage, but you can override it here.
              </p>
            </div>
            <UploadZone 
              onUpload={(files) => setUploadedFiles(prev => [...prev, ...files])}
              accept="image/*,video/*"
              maxSize={500 * 1024 * 1024} // 500MB
            />
          </div>
        );

      case 3: // Voice
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { id: "pNInz6obpgDQGcFmaJgB", name: "Adam", style: "Deep, Professional" },
                { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel", style: "Energetic, Youthful" },
                { id: "TxGEqnHWrfWFTfGW9XjX", name: "Josh", style: "Dramatic, Storyteller" }
              ].map((voice) => (
                <Card 
                  key={voice.id}
                  className={`cursor-pointer transition-all ${selectedVoice === voice.id ? 'border-violet-500 bg-violet-500/10' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'}`}
                  onClick={() => setSelectedVoice(voice.id)}
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-zinc-200">{voice.name}</h3>
                      <p className="text-xs text-zinc-500">{voice.style}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button 
              onClick={generateVoice} 
              disabled={!script || isGeneratingVoice}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white"
            >
              {isGeneratingVoice ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mic className="w-4 h-4 mr-2" />}
              Generate AI Voiceover
            </Button>

            {voiceUrl && (
              <div className="animate-fade-in p-4 bg-zinc-900 border border-zinc-800 rounded-xl mt-4">
                <label className="block text-sm font-medium text-zinc-300 mb-3">Preview Voiceover</label>
                <audio controls className="w-full h-10 outline-none" src={voiceUrl}>
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
          </div>
        );

      case 4: // Generate
        if (videoUrl) {
          return (
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-100">Your Short is Ready!</h2>
              
              <div className="max-w-xs mx-auto rounded-xl overflow-hidden border border-zinc-800 shadow-2xl bg-black">
                <video 
                  src={videoUrl} 
                  controls 
                  className="w-full aspect-[9/16] object-cover"
                  autoPlay
                  loop
                >
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="flex justify-center gap-4 mt-6">
                <Button 
                  onClick={() => window.open(videoUrl, "_blank")}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download MP4
                </Button>
                <Button variant="outline" onClick={() => router.push("/dashboard")}>
                  Dashboard
                </Button>
              </div>
            </div>
          );
        }

        return (
          <div className="flex flex-col items-center w-full">
            <div className="w-full max-w-[280px] mx-auto mb-8 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl bg-zinc-950/50 flex flex-col">
              <div className="text-xs text-center text-zinc-500 py-2 border-b border-zinc-800 bg-zinc-900/50 font-medium shrink-0">Timeline Preview</div>
              <div className="h-[380px] w-full flex-1">
                <EditorProvider projectId="preview-temp">
                  <VideoPreview />
                </EditorProvider>
              </div>
            </div>

            <div className="text-center space-y-6 w-full max-w-sm mx-auto">
              <div>
                <h2 className="text-xl font-bold text-zinc-100 mb-2">
                  {isGeneratingVideo ? "Generating Video..." : "Ready to Render"}
                </h2>
                <p className="text-zinc-400 text-sm">
                  {isGeneratingVideo 
                    ? "Our worker nodes are compiling your media, voiceover, and subtitles..." 
                    : "Double check your preview. Rendering will consume 1 AI Credit."}
                </p>
              </div>

              {isGeneratingVideo ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-zinc-400 font-mono">
                    <span>Rendering</span>
                    <span>{renderProgress}%</span>
                  </div>
                  <Progress value={renderProgress} className="h-2" />
                </div>
              ) : (
                <Button 
                  onClick={generateVideo}
                  className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg py-6 text-lg"
                >
                  <Wand2 className="w-5 h-5 mr-2" />
                  Generate YouTube Short
                </Button>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 relative">
      {/* Glow Effects */}
      <div className="absolute top-10 left-0 w-64 h-64 bg-violet-600/10 rounded-full blur-[80px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-0 w-64 h-64 bg-fuchsia-600/10 rounded-full blur-[80px] pointer-events-none -z-10" />

      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm mb-1">Create Short</h1>
          <p className="text-violet-300/80 text-sm font-medium">Follow the steps to generate your AI video.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")} className="text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl px-4">
          Cancel
        </Button>
      </div>

      {/* Stepper */}
      <div className="mb-12 relative">
        <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-zinc-800/80 -z-10 -translate-y-1/2 hidden md:block">
          <div className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-600 transition-all duration-500 ease-in-out shadow-[0_0_10px_rgba(139,92,246,0.5)]" style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }} />
        </div>
        <div className="flex justify-between items-center gap-2 overflow-x-auto pb-4 scrollbar-none md:pb-0 px-2 md:px-0">
          {STEPS.map((step, index) => {
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;
            const Icon = step.icon;
            
            return (
              <div 
                key={step.id} 
                className={`flex flex-col items-center min-w-[80px] gap-3 transition-all duration-300 ${isActive ? 'text-white scale-110' : isCompleted ? 'text-violet-300' : 'text-zinc-500'}`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg ${
                  isActive ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white ring-4 ring-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.4)]' : 
                  isCompleted ? 'bg-zinc-800 text-violet-400 border border-violet-500/30' : 
                  'bg-zinc-900/80 border border-zinc-800/80 text-zinc-600'
                }`}>
                  {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className={`text-xs font-bold tracking-wide ${isActive ? 'drop-shadow-md' : ''}`}>{step.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="relative group">
        <div className="absolute -inset-[1px] bg-gradient-to-b from-violet-500/30 to-transparent rounded-3xl blur-sm opacity-50 pointer-events-none" />
        <Card className="bg-zinc-950/80 backdrop-blur-xl border-zinc-800/80 shadow-[0_0_40px_-15px_rgba(139,92,246,0.2)] rounded-3xl overflow-hidden min-h-[400px] flex flex-col relative z-10">
          <CardContent className="p-8 md:p-12 flex-1 relative flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20, scale: 0.98 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="flex-1"
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </CardContent>
          
          {/* Navigation Footer */}
          {currentStep < STEPS.length - 1 && (
            <div className="p-6 md:p-8 bg-zinc-900/60 backdrop-blur-md border-t border-zinc-800/80 flex justify-between items-center">
              <Button 
                variant="ghost" 
                onClick={handleBack}
                disabled={currentStep === 0 || isGeneratingScript}
                className="text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl px-6 py-6 font-medium transition-all"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </Button>
              
              <Button 
                onClick={handleNext}
                disabled={
                  (currentStep === 0 && !selectedTemplate) ||
                  (currentStep === 1 && (!input || !script || isGeneratingScript)) ||
                  (currentStep === 3 && (!voiceUrl || isGeneratingVoice)) ||
                  (isGeneratingScript || isGeneratingVoice || isGeneratingVideo)
                }
                className="bg-white text-black hover:bg-zinc-200 shadow-[0_0_20px_rgba(255,255,255,0.2)] rounded-xl px-8 py-6 font-bold text-base transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                Next Step
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
