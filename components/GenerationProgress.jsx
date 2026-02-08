"use client";

import { Loader2, Check, Sparkles } from "lucide-react";

const STEPS = [
  { key: "generating_asset", label: "Generating learning asset" },
  { key: "generating_podcast", label: "Generating podcast outline" },
  { key: "generating_questions", label: "Generating consolidation questions" },
];

export default function GenerationProgress({ currentStatus }) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 mt-4">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-accent-orange" />
        <span className="font-mono text-xs font-semibold text-accent-orange uppercase tracking-wider">
          Generating
        </span>
      </div>
      <div className="space-y-3">
        {STEPS.map((step) => {
          const stepIndex = STEPS.findIndex((s) => s.key === step.key);
          const currentIndex = STEPS.findIndex(
            (s) => s.key === currentStatus
          );
          const isDone =
            currentStatus === "done" || stepIndex < currentIndex;
          const isActive = step.key === currentStatus;

          return (
            <div key={step.key} className="flex items-center gap-3">
              {isDone ? (
                <Check className="w-4 h-4 text-accent-green flex-shrink-0" />
              ) : isActive ? (
                <Loader2 className="w-4 h-4 text-accent-purple flex-shrink-0 animate-spin" />
              ) : (
                <div className="w-4 h-4 rounded-full border border-border flex-shrink-0" />
              )}
              <span
                className={`text-sm ${
                  isDone
                    ? "text-accent-green"
                    : isActive
                    ? "text-foreground"
                    : "text-text-dim"
                }`}
              >
                {step.label}
                {isActive ? "..." : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
