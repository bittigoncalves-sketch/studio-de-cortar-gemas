/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface CADNumberInputProps {
  id: string;
  value: number;
  min: number;
  max: number;
  step: number;
  precision: number;
  suffix: string;
  onChange: (val: number) => void;
  className?: string;
}

export const CADNumberInput: React.FC<CADNumberInputProps> = ({
  id,
  value,
  min,
  max,
  step,
  precision,
  suffix,
  onChange,
  className = '',
}) => {
  const [inputValue, setInputValue] = useState<string>('');
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync state with incoming value while not focused
  useEffect(() => {
    if (!isFocused) {
      setInputValue(value.toFixed(precision));
    }
  }, [value, precision, isFocused]);

  const sanitizeAndEmit = (valStr: string) => {
    // Replace comma with dot for pt-BR input support
    const safeStr = valStr.replace(',', '.');
    let parsed = parseFloat(safeStr);
    if (isNaN(parsed)) {
      parsed = value;
    }
    // Clamp values
    parsed = Math.max(min, Math.min(max, parsed));
    // Apply step alignment
    const factor = Math.pow(10, precision);
    parsed = Math.round(parsed * factor) / factor;
    onChange(parsed);
    return parsed;
  };

  const handleBlur = () => {
    setIsFocused(false);
    const finalVal = sanitizeAndEmit(inputValue);
    setInputValue(finalVal.toFixed(precision));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const finalVal = sanitizeAndEmit(inputValue);
      setInputValue(finalVal.toFixed(precision));
      inputRef.current?.blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      increment(1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      increment(-1);
    }
  };

  const increment = (dir: number) => {
    let nextVal = value + dir * step;
    nextVal = Math.max(min, Math.min(max, nextVal));
    const factor = Math.pow(10, precision);
    nextVal = Math.round(nextVal * factor) / factor;
    onChange(nextVal);
    setInputValue(nextVal.toFixed(precision));
  };

  const handleFocus = () => {
    setIsFocused(true);
    // Auto-select text on click/focus
    setTimeout(() => {
      inputRef.current?.select();
    }, 10);
  };

  return (
    <div id={`${id}-cad-container`} className={`flex items-center font-mono text-xs text-[#E0E0E0] select-none ${className}`}>
      {/* CAD Styled Box: input + unit suffix */}
      <div className="flex-1 flex items-center bg-[#111111] border border-[#3A3A3A] hover:border-gray-500 transition-colors focus-within:ring-1 focus-within:ring-[#2563EB] focus-within:border-[#2563EB] h-7 px-1.5 min-w-[90px]">
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent text-white font-mono text-right outline-none pr-1 select-all selection:bg-[#2563EB]/40"
          style={{ width: '100%', minWidth: '30px' }}
        />
        {suffix && (
          <span className="text-gray-500 text-[10px] pl-1 select-none pr-0.5">{suffix}</span>
        )}
      </div>

      {/* Incremental arrow stack right side */}
      <div className="flex flex-col border-y border-r border-[#3A3A3A] bg-[#1E1E1E]">
        <button
          id={`${id}-btn-up`}
          type="button"
          onClick={() => increment(1)}
          className="p-0.5 hover:bg-[#2563EB]/20 text-gray-400 hover:text-white transition-colors h-3.5 flex items-center justify-center border-b border-[#3A3A3A] cursor-pointer"
          tabIndex={-1}
        >
          <ChevronUp size={10} strokeWidth={3} />
        </button>
        <button
          id={`${id}-btn-down`}
          type="button"
          onClick={() => increment(-1)}
          className="p-0.5 hover:bg-[#2563EB]/20 text-gray-400 hover:text-white transition-colors h-3.5 flex items-center justify-center cursor-pointer"
          tabIndex={-1}
        >
          <ChevronDown size={10} strokeWidth={3} />
        </button>
      </div>
    </div>
  );
};
