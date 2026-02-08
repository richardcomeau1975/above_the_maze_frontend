"use client";

import { Download } from "lucide-react";

export default function DownloadAllBar({ onDownloadAll, disabled }) {
  return (
    <div className="flex items-center justify-between bg-card border border-border rounded-xl px-5 py-4 mt-4">
      <span className="text-text-muted text-sm">
        Download all files for this week
      </span>
      <button
        onClick={onDownloadAll}
        disabled={disabled}
        className="flex items-center gap-2 text-sm font-medium text-text-secondary border border-border px-4 py-2 rounded-lg hover:border-border-hover hover:text-foreground transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Download className="w-3.5 h-3.5" />
        Download All
      </button>
    </div>
  );
}
