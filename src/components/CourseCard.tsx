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
          ? "border-[#881337]/60 bg-white/95 shadow-[0_14px_38px_rgba(136,19,55,0.12)] ring-2 ring-[#881337]/15 hover:-translate-y-1 hover:shadow-[0_20px_46px_rgba(136,19,55,0.18)] dark:border-[#FB7185]/60 dark:bg-stone-900/95 dark:ring-[#FB7185]/20"
          : "border-[#DFD6C9] bg-white/90 shadow-[0_6px_22px_rgba(24,21,18,0.05)] hover:-translate-y-1 hover:border-[#881337]/55 hover:ring-2 hover:ring-[#881337]/15 hover:shadow-[0_18px_40px_rgba(136,19,55,0.11)] dark:border-white/14 dark:bg-stone-900/85 dark:hover:border-[#FB7185]/55 dark:hover:ring-[#FB7185]/20"
      }`}
    >
      <div>
        {/* Top Row: Code + Active Load Badge + Units */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#881337]/10 px-2.5 py-1 font-mono text-sm font-extrabold tracking-wider text-[#881337] transition-colors group-hover:bg-[#881337] group-hover:text-white dark:bg-[#FB7185]/15 dark:text-[#FB7185] dark:group-hover:bg-[#E11D48] dark:group-hover:text-white">
              {code}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200">
                <span
                  className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400"
                  aria-hidden="true"
                />
                Active Load
              </span>
            )}
          </div>

          <div className="shrink-0 text-right tabular-nums">
            <p className="text-base font-extrabold text-[#181512] dark:text-white">
              {units} {units === 1 ? "Unit" : "Units"}
            </p>
            {meta && (
              <p className="font-mono text-xs font-semibold text-[#787067] dark:text-stone-400">
                {meta.lecUnits}L · {meta.labUnits}LAB
              </p>
            )}
          </div>
        </div>

        {/* Course Title */}
        <h2 className="mt-3.5 text-xl sm:text-2xl font-extrabold leading-snug tracking-tight text-[#181512] transition-colors group-hover:text-[#881337] dark:text-white dark:group-hover:text-[#FB7185]">
          {title}
        </h2>

        {/* Interactive Section Switcher (H1 / H2) */}
        {meta && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-[#F3EFE8] p-1 dark:bg-white/8">
              {meta.sections.map((sec) => {
                const isSelected = sec.id === selectedSectionId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => selectCourseSection(code, sec.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition-all duration-150 cursor-pointer tabular-nums active:scale-[0.97] ${
                      isSelected
                        ? "bg-[#881337] text-white shadow-sm dark:bg-[#E11D48]"
                        : "text-[#575049] hover:bg-white hover:text-[#881337] hover:shadow-xs dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-white"
                    }`}
                  >
                    <span>{sec.id}</span>
                    <span className="text-[11px] opacity-85">
                      {sec.seatsTaken}/{sec.seatsMax}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-bold text-[#787067] dark:text-stone-400">
              {meta.category}
            </span>
          </div>
        )}

        {/* Active Section Details */}
        {activeSection && (
          <div className="mt-4 flex flex-col gap-1 rounded-2xl border border-transparent bg-[#F5F1EB] px-4 py-3 text-sm transition-colors group-hover:border-[#881337]/15 group-hover:bg-[#FAF5F0] dark:bg-white/[0.05] dark:group-hover:border-[#FB7185]/20">
            <p className="font-bold text-[#181512] dark:text-stone-100">
              {activeSection.scheduleLabel}
            </p>
            <p className="text-xs font-semibold text-[#575049] dark:text-stone-300">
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
        className={`mt-5 flex w-full min-h-12 items-center justify-center rounded-xl px-4 py-3 text-sm sm:text-base font-bold transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-stone-900 ${
          isEnrolled
            ? "border-2 border-[#881337]/40 bg-[#881337]/10 text-[#881337] hover:bg-[#881337] hover:text-white hover:shadow-[0_8px_20px_rgba(136,19,55,0.25)] focus:ring-[#881337] dark:border-[#FB7185]/45 dark:bg-[#FB7185]/15 dark:text-[#FFE4E6] dark:hover:bg-[#E11D48] dark:hover:text-white"
            : "bg-[#181512] text-white shadow-xs hover:bg-[#881337] hover:shadow-[0_8px_22px_rgba(136,19,55,0.28)] focus:ring-[#181512] dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-[#E11D48] dark:hover:text-white"
        }`}
      >
        {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
      </button>
    </article>
  );
}
