"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, FileText, Lock, Sparkles, X } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { SearchBar } from "@/components/SearchBar";
import type { OAuthUser } from "@/lib/oauth";
import {
  MODE_CONFIGS,
  type SearchMode,
  type SearchResponse,
} from "@/lib/types";

interface ThatSearchAppProps {
  initialUser: OAuthUser | null;
  authError?: string;
}

export function ThatSearchApp({ initialUser, authError }: ThatSearchAppProps) {
  const [user, setUser] = useState<OAuthUser | null>(initialUser);
  const [showLoginModal, setShowLoginModal] = useState(Boolean(authError));
  const [mode, setMode] = useState<SearchMode>("search");
  const [query, setQuery] = useState("");
  const [followUpQuery, setFollowUpQuery] = useState("");
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [activeQuery, setActiveQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const homeInputRef = useRef<HTMLInputElement | null>(null);
  const followUpInputRef = useRef<HTMLInputElement | null>(null);

  const modeConfig = MODE_CONFIGS[mode];
  const isResultsView = Boolean(result || isLoading || error);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        if (isResultsView) {
          followUpInputRef.current?.focus();
        } else {
          homeInputRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isResultsView]);

  const executeSearch = async (searchQuery: string, searchMode: SearchMode = mode) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    if (!user) {
      setShowLoginModal(true);
      return;
    }

    setActiveQuery(trimmed);
    setIsLoading(true);
    setError(null);
    setFollowUpQuery("");

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, mode: searchMode }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Search failed. Please try again.");
        setResult(null);
      } else {
        setResult(data as SearchResponse);
      }
    } catch {
      setError("Network error while contacting ThatSearch API.");
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeChange = (nextMode: SearchMode) => {
    setMode(nextMode);
    if (result && activeQuery) {
      void executeSearch(activeQuery, nextMode);
    }
  };

  const handleResetHome = () => {
    setResult(null);
    setError(null);
    setIsLoading(false);
    setActiveQuery("");
    setQuery("");
    setFollowUpQuery("");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    handleResetHome();
  };

  const answerParagraphs = (result?.answer ?? "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface-lowest">
      <TopNav
        mode={mode}
        onModeChange={handleModeChange}
        showHomeLink={isResultsView}
        onResetHome={handleResetHome}
        user={user}
        onLogout={handleLogout}
      />

      {/* Guest Login Required Popup (shown on submit) */}
      {!user && showLoginModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
          onClick={() => setShowLoginModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-[2px] px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[400px] rounded-3xl border border-outline-variant bg-surface-lowest p-7 shadow-[0_12px_40px_-8px_rgba(0,0,0,0.12)] flex flex-col items-center text-center gap-4"
          >
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              aria-label="Schließen"
              className="absolute right-4 top-4 inline-flex items-center justify-center w-8 h-8 rounded-full text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition-colors duration-120 ease-out cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <div className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-surface-low text-on-surface">
              <Lock className="w-5 h-5" strokeWidth={1.75} />
            </div>

            <div className="flex flex-col gap-1.5">
              <h2
                id="login-modal-title"
                className="text-[20px] leading-7 font-semibold tracking-[-0.3px] text-on-surface"
              >
                Anmeldung erforderlich
              </h2>
              <p className="text-[14px] leading-5 text-on-surface-variant text-pretty">
                Du bist aktuell als Gast unterwegs. Bitte melde dich mit deinem
                M26 Account an, um ThatSearch v2 zu nutzen.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="w-full rounded-xl border border-outline-variant bg-surface-low px-3.5 py-2.5 text-[12px] leading-4 text-on-surface"
              >
                Anmeldung fehlgeschlagen ({authError}). Bitte erneut versuchen.
              </div>
            )}

            <a
              href="/api/auth/login"
              className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 text-[14px] leading-5 font-medium hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-120 ease-out"
            >
              <span>Mit M26 Account anmelden</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </a>
          </div>
        </div>
      )}

      {!isResultsView ? (
        <>
          {/* Center Hero Section */}
          <main className="flex-1 flex flex-col items-center justify-center px-8 pb-12">
            <div className="w-full max-w-[640px] flex flex-col items-center gap-6">
              {/* Brand Wordmark + superscript v2 pill */}
              <div className="flex flex-col items-center gap-1">
                {mode === "code" && (
                  <a
                    href="https://moin26.dev/apps/thatcoding/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-2 inline-flex items-center justify-center gap-1 rounded-full border border-outline-variant bg-surface-lowest text-on-surface-variant px-4 py-1 text-[12px] leading-4 font-medium tracking-[0.1px] hover:bg-surface-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-120 ease-out"
                  >
                    <span>Coding is better with ThatCode</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )}
                <div className="inline-flex items-start gap-1">
                  <h1 className="text-[48px] leading-[56px] font-semibold tracking-[-1.2px] text-on-surface">
                    ThatSearch
                  </h1>
                  <span className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-low px-2 py-0.5 font-mono text-[12px] leading-4 font-medium text-on-surface-variant">
                    v2
                  </span>
                </div>
                {modeConfig.subtitle && (
                  <span className="font-mono text-[12px] leading-4 font-medium text-on-surface-variant">
                    {modeConfig.subtitle}
                  </span>
                )}
              </div>

              {/* Search Bar */}
              <SearchBar
                value={query}
                onChange={setQuery}
                onSubmit={(q) => void executeSearch(q)}
                placeholder={modeConfig.placeholder}
                isLoading={isLoading}
                inputRef={homeInputRef}
              />

              {/* 3 Clickable Example Query Pills */}
              <div
                className="flex flex-wrap items-center justify-center gap-2"
                aria-label="Example queries"
              >
                {modeConfig.examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => {
                      setQuery(example);
                      void executeSearch(example);
                    }}
                    className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-lowest text-on-surface-variant px-4 py-1.5 text-[12px] leading-4 font-medium tracking-[0.1px] hover:bg-surface-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-120 ease-out cursor-pointer"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </main>

          {/* Bottom breathing-room balance spacer */}
          <div className="h-16" aria-hidden="true" />
        </>
      ) : (
        <>
          {/* Results Content */}
          <main className="flex-1 w-full max-w-[720px] mx-auto px-8 pt-6 pb-8 flex flex-col gap-8">
            {/* Query Header */}
            <section aria-label="Search query" className="flex flex-col gap-1">
              <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.5px] text-on-surface text-balance">
                {activeQuery}
              </h1>
              <p className="font-mono text-[12px] leading-4 font-medium text-on-surface-variant tabular-nums">
                {isLoading
                  ? `Searching via Tavily (${modeConfig.label})...`
                  : result
                    ? `${result.sources.length} sources · ${result.responseTime}s · ${modeConfig.label}`
                    : "Search interrupted"}
              </p>
            </section>

            {/* Error State */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-outline-variant bg-surface-low px-5 py-4 text-[14px] leading-5 text-on-surface"
              >
                <p className="font-medium">Unable to complete search</p>
                <p className="mt-1 text-on-surface-variant">{error}</p>
              </div>
            )}

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="flex flex-col gap-8 animate-pulse">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-24 rounded-2xl border border-outline-variant/60 bg-surface-low"
                    />
                  ))}
                </div>
                <div className="border-t border-outline-variant pt-6 flex flex-col gap-3">
                  <div className="h-4 w-24 rounded bg-surface-container" />
                  <div className="h-4 w-full rounded bg-surface-low" />
                  <div className="h-4 w-11/12 rounded bg-surface-low" />
                  <div className="h-4 w-4/5 rounded bg-surface-low" />
                </div>
              </div>
            )}

            {/* Sources Grid */}
            {!isLoading && result && result.sources.length > 0 && (
              <section aria-label="Sources" className="flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-on-surface-variant">
                  <FileText className="w-4 h-4" strokeWidth={1.75} />
                  <h2 className="text-[13px] leading-[18px] font-medium text-on-surface">
                    Sources
                  </h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-stretch">
                  {result.sources.map((source, idx) => (
                    <a
                      key={`${source.url}-${idx}`}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-full flex flex-col justify-between gap-2 rounded-2xl border border-outline-variant bg-surface-lowest p-4 hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-120 ease-out"
                    >
                      <p className="text-[12px] leading-4 font-medium text-on-surface line-clamp-2">
                        {source.title}
                      </p>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[11px] leading-4 text-on-surface-variant truncate">
                          {source.domain}
                        </span>
                        <span className="inline-flex items-center justify-center w-5 h-5 shrink-0 rounded-full bg-surface-low font-mono text-[11px] text-on-surface-variant">
                          {idx + 1}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Answer Section */}
            {!isLoading && result && (
              <section
                aria-label="Answer"
                className="flex flex-col gap-4 border-t border-outline-variant pt-6"
              >
                <div className="flex items-center gap-1.5 text-on-surface-variant">
                  <Sparkles className="w-4 h-4" strokeWidth={1.75} />
                  <h2 className="text-[13px] leading-[18px] font-medium text-on-surface">
                    Answer
                  </h2>
                </div>

                <div className="flex flex-col gap-4 max-w-prose">
                  {answerParagraphs.map((paragraph, index) => (
                    <p
                      key={index}
                      className="text-[16px] leading-6 text-on-surface text-pretty"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            )}
          </main>

          {/* Sticky Bottom Follow-up Bar */}
          <footer className="sticky bottom-0 w-full bg-surface-lowest/95 backdrop-blur-sm border-t border-outline-variant/60 px-8 py-4">
            <div className="w-full max-w-[640px] mx-auto flex flex-col items-center gap-2">
              {!isLoading && result && result.followUpSuggestions.length > 0 && (
                <div
                  className="flex flex-wrap items-center justify-center gap-1.5"
                  aria-label="Follow-up suggestions"
                >
                  {result.followUpSuggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void executeSearch(suggestion)}
                      className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-lowest text-on-surface-variant px-4 py-1 text-[12px] leading-4 font-medium hover:bg-surface-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-120 ease-out cursor-pointer"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              <SearchBar
                value={followUpQuery}
                onChange={setFollowUpQuery}
                onSubmit={(q) => void executeSearch(q)}
                placeholder="Ask a follow-up..."
                isLoading={isLoading}
                inputRef={followUpInputRef}
                ariaLabel="Ask a follow-up question"
              />
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
