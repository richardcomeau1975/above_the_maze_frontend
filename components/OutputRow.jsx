"use client";

import {
  FileText,
  Mic,
  FileSpreadsheet,
  MessageCircle,
  Headphones,
  ExternalLink,
  Download,
} from "lucide-react";

const ICONS = {
  learning_asset: FileText,
  podcast: Mic,
  consolidation_questions: FileSpreadsheet,
  tutor: MessageCircle,
  notebooklm: Headphones,
};

export default function OutputRow({ type, name, description, actionLabel, actionUrl, actionStyle, onAction }) {
  const Icon = ICONS[type] || FileText;
  const isLaunch = actionStyle === "green";
  const isBlue = actionStyle === "blue";

  const colorClass = isLaunch
    ? "text-accent-green border-accent-green/30 hover:bg-accent-green/10"
    : isBlue
    ? "text-accent-blue border-accent-blue/30 hover:bg-accent-blue/10"
    : "text-accent-purple border-accent-purple/30 hover:bg-accent-purple/10";

  const handleClick = () => {
    if (actionUrl) {
      window.open(actionUrl, "_blank", "noopener,noreferrer");
    } else if (onAction) {
      onAction();
    }
  };

  return (
    <div className="flex items-center gap-4 bg-card border border-border rounded-xl px-5 py-4 hover:border-border-hover transition-all">
      <div className="w-9 h-9 rounded-lg bg-input border border-border flex items-center justify-center flex-shrink-0">
        <Icon className="w-4.5 h-4.5 text-text-muted" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-foreground text-sm font-medium">{name}</p>
        <p className="text-text-muted text-xs mt-0.5">{description}</p>
      </div>
      <button
        onClick={handleClick}
        className={`flex items-center gap-1.5 text-sm font-medium border px-4 py-2 rounded-lg transition-all flex-shrink-0 ${colorClass}`}
      >
        {isLaunch ? (
          <ExternalLink className="w-3.5 h-3.5" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        {actionLabel}
      </button>
    </div>
  );
}
