"use client";

import React, { useState } from 'react';

interface ToggleControlProps {
  value?: boolean;
  defaultValue?: boolean;
  onChange?: (value: boolean) => void;
  className?: string;
}

export function ToggleControl({ value, defaultValue = false, onChange, className = '' }: ToggleControlProps) {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const currentValue = isControlled ? (value as boolean) : uncontrolledValue;

  const toggle = () => {
    const next = !currentValue;
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={currentValue}
      onClick={toggle}
      className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-colors outline-none focus:ring-1 focus:ring-blue-500 ${
        currentValue ? 'bg-blue-600' : 'bg-zinc-700'
      } ${className}`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          currentValue ? 'translate-x-3.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}
