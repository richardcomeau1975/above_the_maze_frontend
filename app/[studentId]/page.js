"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCourses } from "../../lib/api";
import Header from "../../components/Header";
import CourseCard from "../../components/CourseCard";
import { Loader2 } from "lucide-react";

export default function CourseListPage() {
  const router = useRouter();
  const params = useParams();
  const studentId = decodeURIComponent(params.studentId);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getCourses(studentId)
      .then((data) => {
        const raw = Array.isArray(data) ? data : data.courses || [];
        // Normalize: backend may return plain strings or objects
        const list = raw.map((c) =>
          typeof c === "string"
            ? { course_code: c, course_name: c.replace(/_/g, " ") }
            : c
        );
        setCourses(list);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [studentId]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-foreground mb-8">Your Courses</h1>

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
        ) : courses.length === 0 ? (
          <p className="text-text-muted text-center py-20">No courses found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course) => (
              <CourseCard
                key={course.course_code || course.name}
                courseCode={course.course_code || course.code || ""}
                courseName={course.course_name || course.name || ""}
                weeks={course.weeks}
                completedWeeks={course.completed_weeks}
                onClick={() =>
                  router.push(
                    `/${encodeURIComponent(studentId)}/${encodeURIComponent(
                      course.course_code || course.code || course.name
                    )}`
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
