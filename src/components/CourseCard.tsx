"use client";

import { useState } from "react";
import { useLoadTracker } from "@/components/LoadTrackerProvider";
import { COURSE_META } from "@/data/courseMeta";

interface CourseCardProps {
  code: string;
  title: string;
  units: number;
}

export default function CourseCard({ code, title, units }: CourseCardProps) {
  const [isEnrolled, setIsEnrolled] = useState(false);
  const { searchQuery, statusFilter, updateCourseEnrollment } = useLoadTracker();

  const meta = COURSE_META[code];

  const handleToggle = () => {
    const nextEnrolled = !isEnrolled;
    setIsEnrolled(nextEnrolled);
    updateCourseEnrollment(code, title, units, nextEnrolled);
  };

  if (statusFilter === "enrolled" && !isEnrolled) {
    return null;
  }
  if (statusFilter === "available" && isEnrolled) {
    return null;
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesSearch =
    normalizedQuery === "" ||
    code.toLowerCase().includes(normalizedQuery) ||
    title.toLowerCase().includes(normalizedQuery) ||
    (meta?.room.toLowerCase().includes(normalizedQuery) ?? false) ||
    (meta?.instructor.toLowerCase().includes(normalizedQuery) ?? false);

  if (!matchesSearch) {
    return null;
  }

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
        isEnrolled
          ? "border-[#7C1D2A]/45 bg-[#FFFDFB] shadow-[0_4px_16px_rgba(124,29,42,0.08)]"
          : "border-[#E6DFD5] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] hover:border-[#CFC5B8]"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg border border-[#E6DFD5] bg-[#FAF8F5] px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-[#1C1917]">
              {code}
            </span>
            {meta && (
              <span className="inline-flex items-center rounded-md bg-[#7C1D2A] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                {meta.section}
              </span>
            )}
          </div>

          <div className="text-right shrink-0">
            <p className="text-sm font-bold text-[#1C1917] tabular-nums">
              {units} {units === 1 ? "Unit" : "Units"}
            </p>
            {meta && (
              <p className="font-mono text-[11px] text-[#8A7F75] tabular-nums">
                {meta.lecUnits}L · {meta.labUnits}LAB
              </p>
            )}
          </div>
        </div>

        <h2 className="mt-3.5 text-lg font-bold leading-snug tracking-tight text-[#1C1917]">
          {title}
        </h2>

        <div className="mt-2 min-h-6 flex flex-wrap items-center gap-2">
          {isEnrolled ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
              <span
                className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                aria-hidden="true"
              />
              Active Load
            </span>
          ) : (
            <span className="inline-flex items-center text-xs font-medium text-[#8A7F75]">
              Available for enrollment
            </span>
          )}
          {meta && (
            <span className="text-xs text-[#8A7F75]">· {meta.category}</span>
          )}
        </div>

        {meta && (
          <div className="mt-3.5 space-y-1.5 rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#575049]">
            <div className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
                className="h-3.5 w-3.5 shrink-0 text-[#7C1D2A]"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="M10 6.5V10l2.5 1.5" strokeLinecap="round" />
              </svg>
              <span className="font-medium text-[#1C1917]">
                {meta.scheduleLabel}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6B625A]">
              <span className="inline-flex items-center gap-1">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <path
                    d="M10 17s5.5-4.3 5.5-9a5.5 5.5 0 1 0-11 0c0 4.7 5.5 9 5.5 9Z"
                    strokeLinejoin="round"
                  />
                  <circle cx="10" cy="8" r="1.8" />
                </svg>
                {meta.room}
              </span>
              <span className="inline-flex items-center gap-1">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.7}
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <circle cx="10" cy="6.5" r="3" />
                  <path
                    d="M4.5 16.5a5.5 5.5 0 0 1 11 0"
                    strokeLinecap="round"
                  />
                </svg>
                {meta.instructor}
              </span>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isEnrolled}
        className={`mt-5 flex w-full min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          isEnrolled
            ? "border border-[#7C1D2A]/30 bg-[#7C1D2A]/8 text-[#7C1D2A] hover:bg-[#7C1D2A] hover:text-white focus:ring-[#7C1D2A]"
            : "bg-[#1C1917] text-white hover:bg-[#7C1D2A] focus:ring-[#1C1917]"
        }`}
      >
        {isEnrolled ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4 shrink-0"
          >
            <path
              d="m5 10.5 3.2 3.2L15 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4 shrink-0"
          >
            <path d="M10 5v10M5 10h10" strokeLinecap="round" />
          </svg>
        )}
        <span>{isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}</span>
      </button>
    </article>
  );
}
