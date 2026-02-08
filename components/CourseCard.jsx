"use client";

import { BookOpen } from "lucide-react";

export default function CourseCard({ courseCode, courseName, weeks, completedWeeks, onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-left w-full bg-card border border-border rounded-xl p-5 hover:border-border-hover transition-all duration-200 group cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="font-mono text-sm font-medium text-accent-purple">
          {courseCode}
        </span>
        <BookOpen className="w-4 h-4 text-text-dim group-hover:text-accent-purple transition-colors" />
      </div>
      <h3 className="text-foreground font-semibold text-base mb-2 leading-snug">
        {courseName}
      </h3>
      <p className="text-text-muted text-sm font-mono">
        {weeks || 0} weeks · {completedWeeks || 0} completed
      </p>
    </button>
  );
}
