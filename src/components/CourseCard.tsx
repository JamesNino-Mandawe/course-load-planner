"use client";

import { useState } from "react";
import { useLoadTracker } from "@/components/LoadTrackerProvider";

interface CourseCardProps {
  code: string;
  title: string;
  units: number;
}

export default function CourseCard({ code, title, units }: CourseCardProps) {
  const [isEnrolled, setIsEnrolled] = useState(false);
  const { searchQuery, updateCourseEnrollment } = useLoadTracker();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesSearch =
    normalizedQuery === "" ||
    code.toLowerCase().includes(normalizedQuery) ||
    title.toLowerCase().includes(normalizedQuery);

  const handleToggle = () => {
    const nextEnrolled = !isEnrolled;
    setIsEnrolled(nextEnrolled);
    updateCourseEnrollment(code, units, nextEnrolled);
  };

  if (!matchesSearch) {
    return null;
  }

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
        isEnrolled
          ? "border-emerald-500/70 bg-emerald-50/40 shadow-sm"
          : "border-slate-200 bg-white shadow-xs hover:border-slate-300"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-lg bg-rose-900/10 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-rose-900">
            {code}
          </span>
          <span className="text-xs font-semibold text-slate-600">
            {units} {units === 1 ? "Unit" : "Units"}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-semibold leading-snug text-slate-900">
          {title}
        </h2>

        <div className="mt-2.5 min-h-6">
          {isEnrolled ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                aria-hidden="true"
              />
              Active Load
            </span>
          ) : (
            <span className="inline-flex items-center text-xs font-medium text-slate-400">
              Not Enrolled
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isEnrolled}
        className={`mt-5 w-full min-h-11 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          isEnrolled
            ? "border border-emerald-600/30 bg-white text-emerald-800 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 focus:ring-emerald-600"
            : "bg-rose-800 text-white hover:bg-rose-900 focus:ring-rose-800"
        }`}
      >
        {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
      </button>
    </article>
  );
}
