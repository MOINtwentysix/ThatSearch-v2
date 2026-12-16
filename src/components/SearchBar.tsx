"use client";

import { ArrowRight, Loader2, Search } from "lucide-react";
import type { RefObject } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  placeholder: string;
  isLoading?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  ariaLabel?: string;
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  isLoading = false,
  inputRef,
  ariaLabel = "Search ThatSearch",
}: SearchBarProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      inputRef?.current?.focus();
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="w-full flex items-center gap-2 rounded-full border border-outline-variant bg-surface-lowest pl-6 pr-2 py-2 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] focus-within:border-outline transition-colors duration-120 ease-out"
    >
      <Search
        className="w-5 h-5 text-on-surface-variant shrink-0"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        placeholder={placeholder}
        autoComplete="off"
        disabled={isLoading}
        className="w-full border-0 bg-transparent p-0 text-[16px] leading-6 text-on-surface placeholder:text-on-surface-variant focus:ring-0 focus:outline-none disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={isLoading}
        aria-label="Submit search"
        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-on-primary shrink-0 hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-120 ease-out disabled:opacity-60 cursor-pointer"
      >
        {isLoading ? (
          <Loader2 className="w-[18px] h-[18px] animate-spin" strokeWidth={2} />
        ) : (
          <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2} />
        )}
      </button>
    </form>
  );
}
