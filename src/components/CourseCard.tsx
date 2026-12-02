"use client";

import { useState } from "react";
import { useLoadTracker } from "@/components/LoadTrackerProvider";
import { COURSE_META, getSection } from "@/data/courseMeta";

interface CourseCardProps {
  code: string;
  title: string;
  units: number;
}

export default function CourseCard({ code, title, units }: CourseCardProps) {
  const [isEnrolled, setIsEnrolled] = useState(false);
  const {
    selectedSections,
    searchQuery,
    statusFilter,
    getSortOrder,
    setHoveredCode,
    updateCourseEnrollment,
    selectCourseSection,
  } = useLoadTracker();

  const meta = COURSE_META[code];
  const selectedSectionId =
    selectedSections[code] ?? meta?.sections[0]?.id ?? "H1";
  const activeSection = getSection(code, selectedSectionId);

  const handleToggle = () => {
    const nextEnrolled = !isEnrolled;
    setIsEnrolled(nextEnrolled);
    updateCourseEnrollment(code, title, units, selectedSectionId, nextEnrolled);
  };

  if (statusFilter === "enrolled" && !isEnrolled) {
    return null;
  }
  if (statusFilter === "available" && isEnrolled) {
    return null;
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesSection =
    meta?.sections.some(
      (s) =>
        s.id.toLowerCase().includes(normalizedQuery) ||
        s.room.toLowerCase().includes(normalizedQuery) ||
        s.instructor.toLowerCase().includes(normalizedQuery)
    ) ?? false;

  const matchesSearch =
    normalizedQuery === "" ||
    code.toLowerCase().includes(normalizedQuery) ||
    title.toLowerCase().includes(normalizedQuery) ||
    matchesSection;

  if (!matchesSearch) {
    return null;
  }

  return (
    <article
      style={{ order: getSortOrder(code) }}
      onMouseEnter={() => setHoveredCode(code)}
      onMouseLeave={() => setHoveredCode(null)}
      className={`group flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-md transition-all duration-200 ${
        isEnrolled
          ? "border-[#7C1D2A]/45 bg-white/95 shadow-[0_8px_28px_rgba(124,29,42,0.08)] dark:border-[#FB7185]/40 dark:bg-stone-900/90 dark:shadow-[0_8px_28px_rgba(225,29,72,0.12)]"
          : "border-[#E6DFD5]/90 bg-white/85 shadow-[0_2px_10px_rgba(28,25,23,0.03)] hover:border-[#CFC5B8] hover:shadow-[0_8px_24px_rgba(28,25,23,0.06)] dark:border-white/10 dark:bg-stone-900/75 dark:hover:border-white/20"
      }`}
    >
      <div>
        {/* Top Row: Code + Active Load Badge + Units */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold tracking-wide text-[#7C1D2A] dark:text-[#FB7185]">
              {code}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                  aria-hidden="true"
                />
                Active Load
              </span>
            )}
          </div>

          <div className="shrink-0 text-right tabular-nums">
            <p className="text-sm font-bold text-[#1C1917] dark:text-stone-100">
              {units} {units === 1 ? "Unit" : "Units"}
            </p>
            {meta && (
              <p className="font-mono text-[11px] text-[#8A7F75] dark:text-stone-500">
                {meta.lecUnits}L · {meta.labUnits}LAB
              </p>
            )}
          </div>
        </div>

        {/* Course Title */}
        <h2 className="mt-2.5 text-lg font-bold leading-snug tracking-tight text-[#1C1917] dark:text-white">
          {title}
        </h2>

        {/* Minimal Section Switcher (H1 / H2) */}
        {meta && (
          <div className="mt-3.5 flex items-center gap-2">
            <span className="text-[11px] font-medium text-[#8A7F75] dark:text-stone-500">
              Section
            </span>
            <div className="inline-flex rounded-lg bg-[#F5F1EB] p-0.5 dark:bg-white/6">
              {meta.sections.map((sec) => {
                const isSelected = sec.id === selectedSectionId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => selectCourseSection(code, sec.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all cursor-pointer tabular-nums ${
                      isSelected
                        ? "bg-[#7C1D2A] text-white shadow-xs dark:bg-[#E11D48]"
                        : "text-[#6B625A] hover:text-[#1C1917] dark:text-stone-400 dark:hover:text-white"
                    }`}
                  >
                    <span>{sec.id}</span>
                    <span className="opacity-75 text-[10px]">
                      {sec.seatsTaken}/{sec.seatsMax}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Clean Schedule & Room Summary */}
        {activeSection && (
          <div className="mt-3.5 space-y-1 rounded-xl bg-[#F5F1EB]/75 px-3.5 py-2.5 text-xs dark:bg-white/[0.04]">
            <p className="font-semibold text-[#1C1917] dark:text-stone-200">
              {activeSection.scheduleLabel}
            </p>
            <p className="text-[11px] text-[#6B625A] dark:text-stone-400">
              {activeSection.room} · {activeSection.instructor}
            </p>
          </div>
        )}
      </div>

      {/* Enroll / Drop Toggle Button (Exact Required Ternary Labels) */}
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isEnrolled}
        className={`mt-5 flex w-full min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-stone-900 ${
          isEnrolled
            ? "border border-[#7C1D2A]/30 bg-[#7C1D2A]/8 text-[#7C1D2A] hover:bg-[#7C1D2A] hover:text-white focus:ring-[#7C1D2A] dark:border-[#FB7185]/35 dark:bg-[#FB7185]/12 dark:text-[#FFE4E6] dark:hover:bg-[#E11D48] dark:hover:text-white"
            : "bg-[#1C1917] text-white hover:bg-[#7C1D2A] focus:ring-[#1C1917] dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-[#FB7185] dark:hover:text-white"
        }`}
      >
        <span>{isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}</span>
      </button>
    </article>
  );
}
