"use client";

import { TransformSection } from "./sections/transform-section";
import { ColorSection } from "./sections/color-section";
import { AudioSection } from "./sections/audio-section";
import { TextSection } from "./sections/text-section";
import { AnimationSection } from "./sections/animation-section";
import { MetadataSection } from "./sections/metadata-section";

// Each *Section component already renders its own InspectorAccordion,
// so we render them directly here instead of wrapping them a second time
// (the previous version double-wrapped every section, showing each title twice).
export function InspectorWorkspace() {
  return (
    <div className="flex flex-col h-full w-full overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800">
      <TransformSection />
      <ColorSection />
      <TextSection />
      <AudioSection />
      <AnimationSection />
      <MetadataSection />
    </div>
  );
}
