"use client";

import React, { useState } from 'react';

interface ButtonGroupOption {
  icon: React.ReactNode;
  value: string;
  label?: string;
}

interface ButtonGroupProps {
  options: ButtonGroupOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function ButtonGroup({ options, value, defaultValue, onChange, className = '' }: ButtonGroupProps) {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? options[0]?.value);
  const currentValue = isControlled ? value : uncontrolledValue;

  const commitValue = (next: string) => {
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
  };

  return (
    <div className={`flex items-center bg-zinc-900 border border-zinc-700 rounded overflow-hidden ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          title={option.label}
          onClick={() => commitValue(option.value)}
          className={`flex-1 flex items-center justify-center p-1.5 transition-colors ${
            currentValue === option.value
              ? 'bg-blue-600 text-white'
              : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
          }`}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
}
