import { redirect } from "next/navigation";

export default function Home() {
  // Root page — in production, students bookmark their /[studentId] URL directly.
  // This page just shows a simple message.
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-foreground mb-2">Above the Maze</h1>
        <p className="text-text-muted text-sm">Use the link your instructor shared to access your dashboard.</p>
      </div>
    </div>
  );
}
