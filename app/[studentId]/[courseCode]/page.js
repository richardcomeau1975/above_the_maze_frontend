"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCourses, getTopics } from "../../../lib/api";
import Header from "../../../components/Header";
import WeekCell from "../../../components/WeekCell";
import { Loader2 } from "lucide-react";

export default function WeekGridPage() {
  const router = useRouter();
  const params = useParams();
  const studentId = decodeURIComponent(params.studentId);
  const courseCode = decodeURIComponent(params.courseCode);

  const [weeks, setWeeks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [courseName, setCourseName] = useState(courseCode.replace(/_/g, " "));

  useEffect(() => {
    setLoading(true);
    getTopics(studentId, courseCode)
      .then((data) => {
        const list = Array.isArray(data) ? data : data.topics || data.weeks || [];
        setWeeks(list);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [studentId, courseCode]);

  useEffect(() => {
    getCourses(studentId).then((data) => {
      const list = Array.isArray(data) ? data : data.courses || [];
      const match = list.find(
        (c) => (c.course_code || c.code || c.name) === courseCode
      );
      if (match) setCourseName(match.course_name || match.name || courseCode);
    }).catch(() => {});
  }, [studentId, courseCode]);

  return (
    <div className="min-h-screen bg-background">
      <Header
        backHref={`/${encodeURIComponent(studentId)}`}
        backLabel="Courses"
      />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-foreground mb-2">
          {courseName}
        </h1>
        <p className="text-text-muted text-sm font-mono mb-8">
          {courseCode.replace(/_/g, " ")} · Select a week
        </p>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-6 h-6 text-accent-purple animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-400 text-sm mb-3">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-sm text-accent-purple hover:underline"
            >
              Retry
            </button>
          </div>
        ) : weeks.length === 0 ? (
          <p className="text-text-muted text-center py-20">No weeks configured</p>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
            {weeks.map((week) => (
              <WeekCell
                key={week.week_number}
                weekNumber={week.week_number}
                status={week.status}
                topicCount={week.topic_count || (week.topics ? week.topics.length : 0)}
                onClick={() =>
                  router.push(
                    `/${encodeURIComponent(studentId)}/${encodeURIComponent(
                      courseCode
                    )}/${encodeURIComponent(week.week_number)}`
                  )
                }
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
