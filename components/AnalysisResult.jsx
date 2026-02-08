"use client";

import { Sparkles } from "lucide-react";

export default function AnalysisResult({
  analysis,
  generatedTopics,
  generatingTopic,
  onGenerate,
}) {
  if (!analysis) return null;

  const { split, topics } = analysis;

  return (
    <div className="bg-card border border-border rounded-xl p-6 mt-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-accent-blue" />
        <span className="font-mono text-xs font-semibold text-accent-blue uppercase tracking-wider">
          Analysis
        </span>
      </div>

      {!split ? (
        <div>
          <p className="text-text-secondary text-sm mb-3">
            All your materials cover one topic:
          </p>
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-accent-purple/15 text-accent-purple border border-accent-purple/30 px-3 py-1 rounded-full text-sm font-medium">
              {topics[0].name}
            </span>
          </div>
          <button
            onClick={() => onGenerate(topics[0].name, 0)}
            disabled={generatingTopic !== null || generatedTopics.has(topics[0].name)}
            className="bg-accent-green text-background font-semibold text-sm px-5 py-2.5 rounded-lg hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generatedTopics.has(topics[0].name) ? "Done" : "Generate"}
          </button>
        </div>
      ) : (
        <div>
          <p className="text-text-secondary text-sm mb-4">
            Your materials cover two distinct topics. Generate them one at a
            time:
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {topics.map((t) => (
              <span
                key={t.name}
                className="bg-accent-purple/15 text-accent-purple border border-accent-purple/30 px-3 py-1 rounded-full text-sm font-medium"
              >
                {t.name}
              </span>
            ))}
          </div>
          <div className="mb-4 space-y-1">
            {topics.map((t, i) => (
              <p
                key={i}
                className="text-text-muted text-xs font-mono"
              >
                Topic {i + 1}:{" "}
                {t.files === "all" || (Array.isArray(t.files) && t.files[0] === "all")
                  ? "All files"
                  : Array.isArray(t.files)
                  ? t.files
                      .map((f) =>
                        typeof f === "string"
                          ? f
                          : `${f.name}${f.pages !== "all" ? ` p.${f.pages}` : ""}`
                      )
                      .join(", ")
                  : "All files"}
              </p>
            ))}
          </div>
          <div className="flex gap-3">
            {topics.map((t, i) => {
              const isDone = generatedTopics.has(t.name);
              const isGenerating = generatingTopic === i;
              const canGenerate =
                !isDone &&
                generatingTopic === null &&
                (i === 0 || generatedTopics.has(topics[0].name));

              return (
                <button
                  key={t.name}
                  onClick={() => onGenerate(t.name, i)}
                  disabled={!canGenerate || isGenerating}
                  className={`text-sm font-semibold px-5 py-2.5 rounded-lg transition-all ${
                    isDone
                      ? "text-accent-green border border-accent-green/30 bg-transparent cursor-default"
                      : canGenerate
                      ? "bg-accent-green text-background hover:brightness-110"
                      : "border border-border text-text-dim bg-transparent cursor-not-allowed"
                  }`}
                >
                  {isDone
                    ? "Done"
                    : isGenerating
                    ? "Generating..."
                    : `Generate Topic ${i + 1}`}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
