"use client";

import React from "react";
import { Wind } from "lucide-react";

interface CornerNavProps {
  visible: boolean;
  onResetTop: () => void;
}

export function CornerNav({ visible, onResetTop }: CornerNavProps) {
  return (
    <header
      aria-hidden={!visible}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-5 md:px-10 md:py-7 transition-all duration-500 pointer-events-none ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
      }`}
    >
      <button
        type="button"
        onClick={onResetTop}
        tabIndex={visible ? 0 : -1}
        className={`inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors cursor-pointer ${
          visible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-zinc-950/70 backdrop-blur-md">
          <Wind className="h-4 w-4 text-emerald-400" />
        </span>
        <span>AeroTrace</span>
      </button>
    </header>
  );
}
