"use client";

import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Header({ backHref, backLabel }) {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <GraduationCap className="w-6 h-6 text-accent-purple" />
          <span className="text-lg font-semibold text-foreground tracking-tight">
            Above the Maze
          </span>
        </Link>
        {backHref && (
          <Link
            href={backHref}
            className="text-sm text-text-muted hover:text-accent-purple transition-colors no-underline flex items-center gap-1"
          >
            <span>←</span> {backLabel || "Back"}
          </Link>
        )}
      </div>
    </header>
  );
}
