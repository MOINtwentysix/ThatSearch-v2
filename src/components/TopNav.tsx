"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut, User } from "lucide-react";
import { MODE_LIST, type SearchMode } from "@/lib/types";
import type { OAuthUser } from "@/lib/oauth";

interface TopNavProps {
  mode: SearchMode;
  onModeChange: (mode: SearchMode) => void;
  showHomeLink?: boolean;
  onResetHome?: () => void;
}

export function TopNav({
  mode,
  onModeChange,
  showHomeLink = false,
  onResetHome,
}: TopNavProps) {
  const [user, setUser] = useState<OAuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: OAuthUser | null }) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const nextIndex =
        e.key === "ArrowRight"
          ? (index + 1) % MODE_LIST.length
          : (index - 1 + MODE_LIST.length) % MODE_LIST.length;
      onModeChange(MODE_LIST[nextIndex].id);
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  const initials = (user?.name || user?.email || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header className="w-full px-8 pt-6 pb-4 grid grid-cols-3 items-start">
      {/* Left: Brand link on results view, or spacer on home */}
      <div className="justify-self-start flex items-center pt-1">
        {showHomeLink ? (
          <button
            type="button"
            onClick={onResetHome}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-on-surface hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-120 ease-out cursor-pointer"
          >
            <span className="text-[16px] leading-6 font-medium tracking-[-0.1px]">
              ThatSearch
            </span>
            <span className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-low px-1.5 py-0.5 font-mono text-[12px] leading-4 font-medium text-on-surface-variant">
              v2
            </span>
          </button>
        ) : (
          <div aria-hidden="true" />
        )}
      </div>

      {/* Center: Floating Segmented Mode Switcher + Sponsored Badge */}
      <nav
        aria-label="Search mode navigation"
        className="justify-self-center flex flex-col items-center gap-2"
      >
        <div
          role="tablist"
          aria-label="Search modes"
          className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-low p-1"
        >
          {MODE_LIST.map((item, index) => {
            const isSelected = mode === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onModeChange(item.id)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={`inline-flex items-center justify-center rounded-full px-4 py-1.5 text-[13px] leading-[18px] font-medium transition-colors duration-120 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
                  isSelected
                    ? "bg-surface-lowest text-on-surface shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <a
          href="https://tavily.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1 rounded-full border border-outline-variant bg-surface-lowest text-on-surface-variant px-4 py-1 text-[12px] leading-4 font-medium tracking-[0.1px] hover:bg-surface-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-120 ease-out"
        >
          Sponsored by Tavily ↗
        </a>
      </nav>

      {/* Right: OAuth Sign In / User Profile Button */}
      <div ref={menuRef} className="justify-self-end relative flex items-center">
        {user ? (
          <>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Account menu"
              aria-expanded={menuOpen}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline-variant bg-surface-low text-on-surface overflow-hidden hover:border-outline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-120 ease-out cursor-pointer"
            >
              {user.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.picture}
                  alt={user.name || "User"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[13px] font-medium">{initials}</span>
              )}
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-11 z-20 w-56 rounded-2xl border border-outline-variant bg-surface-lowest p-2 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.08)]">
                <div className="px-3 py-2 border-b border-outline-variant/60">
                  {user.name && (
                    <p className="text-[13px] font-medium text-on-surface truncate">
                      {user.name}
                    </p>
                  )}
                  {user.email && (
                    <p className="text-[12px] text-on-surface-variant truncate">
                      {user.email}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="mt-1 w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-on-surface-variant hover:bg-surface-low hover:text-on-surface transition-colors duration-120 ease-out cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.75} />
                  Sign out
                </button>
              </div>
            )}
          </>
        ) : (
          <a
            href="/api/auth/login"
            aria-label="Sign in with OAuth"
            title="Sign in"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-120 ease-out"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </a>
        )}
      </div>
    </header>
  );
}
