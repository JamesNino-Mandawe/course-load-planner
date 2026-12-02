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
      className={`group flex flex-col justify-between rounded-3xl border p-6 backdrop-blur-xl transition-all duration-200 ${
        isEnrolled
          ? "border-[#881337]/45 bg-white/92 shadow-[0_12px_36px_rgba(136,19,55,0.1)] dark:border-[#FB7185]/45 dark:bg-stone-900/90 dark:shadow-[0_12px_36px_rgba(225,29,72,0.14)]"
          : "border-[#E4DDD2]/90 bg-white/80 shadow-[0_4px_20px_rgba(24,21,18,0.04)] hover:-translate-y-0.5 hover:border-[#CFC5B8] hover:shadow-[0_12px_30px_rgba(24,21,18,0.07)] dark:border-white/12 dark:bg-stone-900/75 dark:hover:border-white/22"
      }`}
    >
      <div>
        {/* Top Row: Code + Active Load Badge + Units */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold tracking-wider text-[#881337] dark:text-[#FB7185]">
              {code}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                  aria-hidden="true"
                />
                Active Load
              </span>
            )}
          </div>

          <div className="shrink-0 text-right tabular-nums">
            <p className="text-sm font-extrabold text-[#181512] dark:text-stone-100">
              {units} {units === 1 ? "Unit" : "Units"}
            </p>
            {meta && (
              <p className="font-mono text-[11px] text-[#8A7F75] dark:text-stone-400">
                {meta.lecUnits}L · {meta.labUnits}LAB
              </p>
            )}
          </div>
        </div>

        {/* Course Title */}
        <h2 className="mt-3 text-xl font-bold leading-snug tracking-tight text-[#181512] dark:text-white">
          {title}
        </h2>

        {/* Minimal Section Switcher (H1 / H2) */}
        {meta && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-[#F3EFE8] p-1 dark:bg-white/6">
              {meta.sections.map((sec) => {
                const isSelected = sec.id === selectedSectionId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => selectCourseSection(code, sec.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold transition-all cursor-pointer tabular-nums ${
                      isSelected
                        ? "bg-[#881337] text-white shadow-xs dark:bg-[#E11D48]"
                        : "text-[#6B625A] hover:text-[#181512] dark:text-stone-400 dark:hover:text-white"
                    }`}
                  >
                    <span>{sec.id}</span>
                    <span className="text-[10px] opacity-75">
                      {sec.seatsTaken}/{sec.seatsMax}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-medium text-[#8A7F75] dark:text-stone-400">
              {meta.category}
            </span>
          </div>
        )}

        {/* Active Section Details */}
        {activeSection && (
          <div className="mt-4 flex flex-col gap-0.5 rounded-2xl bg-[#F5F1EB]/85 px-4 py-3 text-xs dark:bg-white/[0.04]">
            <p className="font-semibold text-[#181512] dark:text-stone-100">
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
        className={`mt-5 flex w-full min-h-11 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-stone-900 ${
          isEnrolled
            ? "border border-[#881337]/30 bg-[#881337]/8 text-[#881337] hover:bg-[#881337] hover:text-white focus:ring-[#881337] dark:border-[#FB7185]/40 dark:bg-[#FB7185]/14 dark:text-[#FFE4E6] dark:hover:bg-[#E11D48] dark:hover:text-white"
            : "bg-[#181512] text-white hover:bg-[#881337] focus:ring-[#181512] dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-[#E11D48] dark:hover:text-white"
        }`}
      >
        {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
      </button>
    </article>
  );
}
