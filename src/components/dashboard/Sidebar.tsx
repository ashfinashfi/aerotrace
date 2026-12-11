"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Bookmark,
  History,
  LogOut,
  LogIn,
  Wind,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
  Home,
  X,
} from "lucide-react";
import type { UiStrings } from "@/lib/i18n";

export interface SavedCityItem {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
}

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: "overview" | "cities" | "history";
  onSelectTab: (tab: "overview" | "cities" | "history") => void;
  savedCities: SavedCityItem[];
  onSelectCity: (city: SavedCityItem) => void;
  onDeleteCity: (id: string) => void;
  onSignOut: () => void;
  userEmail?: string;
  isAuthenticated: boolean;
  strings: UiStrings;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  activeTab,
  onSelectTab,
  savedCities,
  onSelectCity,
  onDeleteCity,
  onSignOut,
  userEmail,
  isAuthenticated,
  strings,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const navItems: {
    id: "overview" | "cities" | "history";
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "overview",
      label: strings.overview,
      icon: <LayoutGrid className="h-4 w-4" />,
    },
    {
      id: "cities",
      label: strings.savedCities,
      icon: <Bookmark className="h-4 w-4" />,
    },
    {
      id: "history",
      label: strings.aiHistory,
      icon: <History className="h-4 w-4" />,
    },
  ];

  const renderSidebarBody = (isMobile: boolean) => {
    const isCollapsed = isMobile ? false : collapsed;
    return (
      <>
        {/* Top Brand */}
        <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-3">
          <Link
            href="/"
            onClick={() => isMobile && onCloseMobile()}
            className="flex items-center gap-2.5 overflow-hidden text-sm font-semibold text-zinc-100"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-zinc-900">
              <Wind className="h-4 w-4 text-emerald-400" />
            </span>
            {!isCollapsed && <span className="truncate">AeroTrace</span>}
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200 transition-colors"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-2 overflow-y-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  if (isMobile) onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-zinc-800/80 text-zinc-50"
                    : "text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200"
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

          {!isCollapsed && savedCities.length > 0 && (
            <div className="pt-5">
              <div className="px-2.5 pb-2 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                {strings.pinnedLocations}
              </div>
              <div className="space-y-1">
                {savedCities.map((c) => (
                  <div
                    key={c.id}
                    className="group flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-100"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCity(c);
                        onSelectTab("overview");
                        if (isMobile) onCloseMobile();
                      }}
                      className="flex-1 truncate text-left"
                    >
                      {c.name}
                      {c.country ? (
                        <span className="ml-1 text-zinc-600">· {c.country}</span>
                      ) : null}
                    </button>
                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => onDeleteCity(c.id)}
                        title="Remove city"
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 text-zinc-500 hover:text-red-400 transition-opacity"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/[0.08] p-2 space-y-1">
          <Link
            href="/"
            onClick={() => isMobile && onCloseMobile()}
            className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs text-zinc-400 hover:bg-zinc-900/70 hover:text-zinc-200 transition-colors"
          >
            <Home className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>{strings.landingStory}</span>}
          </Link>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                if (isMobile) onCloseMobile();
                onSignOut();
              }}
              className="w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs text-zinc-400 hover:bg-zinc-900/70 hover:text-red-300 transition-colors"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!isCollapsed && (
                <span className="truncate">
                  {strings.signOut}
                  {userEmail ? ` (${userEmail.split("@")[0]})` : ""}
                </span>
              )}
            </button>
          ) : (
            <Link
              href="/login?redirect=/dashboard"
              onClick={() => isMobile && onCloseMobile()}
              className="w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs text-emerald-300 hover:bg-zinc-900/70 hover:text-emerald-200 transition-colors"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate">{strings.signIn}</span>}
            </Link>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col border-r border-white/[0.08] bg-[#0a0b0e] transition-all duration-200 ${
          collapsed ? "w-14" : "w-60"
        } shrink-0`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-white/[0.08] bg-[#0a0b0e] shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}
