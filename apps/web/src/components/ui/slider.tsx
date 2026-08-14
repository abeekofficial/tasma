"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface SliderProps {
  value: number[];
  onValueChange?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  disabled?: boolean;
}

export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  className = "",
  disabled,
}: SliderProps) {
  const current = value[0] ?? min;
  const percentage = Math.max(0, Math.min(100, ((current - min) / (max - min)) * 100));

  return (
    <div className={cn("relative flex items-center h-4 w-full", className)}>
      <div className="relative w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
        <div
          className="absolute top-0 left-0 h-full bg-violet-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        onChange={(e) => onValueChange?.([parseFloat(e.target.value)])}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />
      <div
        className="absolute top-1/2 h-3 w-3 -translate-y-1/2 -translate-x-1/2 rounded-full bg-white shadow pointer-events-none"
        style={{ left: `${percentage}%` }}
      />
    </div>
  );
}
