'use client';

import React, { createContext, useContext, useState, cloneElement, isValidElement } from 'react';

interface TooltipContextValue {
  isVisible: boolean;
  show: () => void;
  hide: () => void;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function useTooltipContext() {
  const ctx = useContext(TooltipContext);
  if (!ctx) throw new Error('TooltipTrigger/TooltipContent must be used within <Tooltip>');
  return ctx;
}

// TooltipProvider exists for API compatibility with the compound pattern
// (each Tooltip manages its own visibility, so there's nothing shared to provide).
export function TooltipProvider({ children }: { children: React.ReactNode; delayDuration?: number }) {
  return <>{children}</>;
}

export function Tooltip({ children }: { children: React.ReactNode }) {
  const [isVisible, setIsVisible] = useState(false);
  const value: TooltipContextValue = {
    isVisible,
    show: () => setIsVisible(true),
    hide: () => setIsVisible(false),
  };

  return (
    <TooltipContext.Provider value={value}>
      <span className="relative inline-flex">{children}</span>
    </TooltipContext.Provider>
  );
}

export function TooltipTrigger({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) {
  const { show, hide } = useTooltipContext();
  const handlers = {
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
  };

  if (asChild && isValidElement(children)) {
    return cloneElement(children as React.ReactElement<any>, handlers);
  }

  return (
    <span className="inline-flex" {...handlers}>
      {children}
    </span>
  );
}

export interface TooltipContentProps {
  children: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export function TooltipContent({ children, side = 'top', className = '' }: TooltipContentProps) {
  const { isVisible } = useTooltipContext();
  if (!isVisible) return null;

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-zinc-800 border-l-transparent border-r-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-zinc-800 border-l-transparent border-r-transparent border-t-transparent',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-zinc-800 border-t-transparent border-b-transparent border-r-transparent',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-zinc-800 border-t-transparent border-b-transparent border-l-transparent',
  };

  return (
    <div
      className={`absolute z-50 px-2.5 py-1.5 text-xs font-medium text-zinc-100 bg-zinc-800 rounded shadow-lg whitespace-nowrap animate-fade-in pointer-events-none ${positionClasses[side]} ${className}`}
    >
      {children}
      <div className={`absolute border-4 ${arrowClasses[side]}`} />
    </div>
  );
}
