import { Navbar } from "@/components/marketing/navigation/navbar";
import { Footer } from "@/components/marketing/navigation/footer";
import { Hero } from "@/components/marketing/sections/hero";
import { Features } from "@/components/marketing/sections/features";
import { Workflow } from "@/components/marketing/sections/workflow";
import { AIDemo } from "@/components/marketing/sections/ai-demo";
import { VideoShowcase } from "@/components/marketing/sections/video-showcase";
import { Testimonials } from "@/components/marketing/sections/testimonials";
import { Integrations } from "@/components/marketing/sections/integrations";
import { Pricing } from "@/components/marketing/sections/pricing";
import { FAQ } from "@/components/marketing/sections/faq";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Hero />
        <Features />
        <Workflow />
        <AIDemo />
        <VideoShowcase />
        <Testimonials />
        <Integrations />
        <Pricing />
        <FAQ />
      </main>

      <Footer />
    </div>
  );
}
