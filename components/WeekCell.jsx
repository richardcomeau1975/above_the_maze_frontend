"use client";

import { Check } from "lucide-react";

export default function WeekCell({ weekNumber, status, topicCount, onClick }) {
  const hasContent = status === "has_content";
  const borderColor = hasContent
    ? topicCount >= 2
      ? "border-accent-blue"
      : "border-accent-green"
    : "border-border";
  const textColor = hasContent
    ? topicCount >= 2
      ? "text-accent-blue"
      : "text-accent-green"
    : "text-text-dim";

  return (
    <button
      onClick={onClick}
      className={`w-full aspect-square bg-card border ${borderColor} rounded-xl flex flex-col items-center justify-center gap-2 hover:border-border-hover transition-all duration-200 cursor-pointer`}
    >
      <span className="font-mono text-sm font-medium text-foreground">
        Week {weekNumber}
      </span>
      {hasContent ? (
        <span className={`flex items-center gap-1 text-xs font-mono ${textColor}`}>
          <Check className="w-3 h-3" />
          {topicCount} topic{topicCount !== 1 ? "s" : ""}
        </span>
      ) : (
        <span className="text-xs font-mono text-text-dim">Empty</span>
      )}
    </button>
  );
}
