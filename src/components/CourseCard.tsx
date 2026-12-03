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
      className={`group relative flex h-full flex-col justify-between rounded-3xl border p-5 sm:p-6 backdrop-blur-md transition-all duration-200 ${
        isEnrolled
          ? "border-[#881337]/50 bg-white/95 shadow-[0_12px_34px_rgba(136,19,55,0.1)] ring-1 ring-[#881337]/15 hover:-translate-y-0.5 hover:shadow-[0_16px_42px_rgba(136,19,55,0.15)]"
          : "border-[#E4DDD2]/90 bg-white/90 shadow-[0_6px_22px_rgba(24,21,18,0.04)] hover:-translate-y-0.5 hover:border-[#881337]/45 hover:bg-white hover:ring-1 hover:ring-[#881337]/12 hover:shadow-[0_14px_34px_rgba(24,21,18,0.08)]"
      }`}
    >
      <div>
        {/* Top Row: Course Code + Active Load Badge + Units */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#881337]/10 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-[#881337] transition-colors group-hover:bg-[#881337] group-hover:text-white">
              {code}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                  aria-hidden="true"
                />
                Active Load
              </span>
            )}
          </div>

          <div className="shrink-0 text-right tabular-nums">
            <p className="text-sm font-bold text-[#181512]">
              {units} {units === 1 ? "Unit" : "Units"}
            </p>
            {meta && (
              <p className="font-mono text-[11px] font-normal text-[#787067]">
                {meta.lecUnits}L · {meta.labUnits}LAB
              </p>
            )}
          </div>
        </div>

        {/* Course Title */}
        <h2 className="mt-3 text-xl font-bold leading-snug tracking-tight text-[#181512] transition-colors group-hover:text-[#881337]">
          {title}
        </h2>

        {/* Section Switcher (H1 / H2) */}
        {meta && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-[#EFEAE2] bg-[#FAF7F2] p-1">
              {meta.sections.map((sec) => {
                const isSelected = sec.id === selectedSectionId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => selectCourseSection(code, sec.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-all duration-150 cursor-pointer tabular-nums active:scale-[0.97] ${
                      isSelected
                        ? "bg-[#881337] text-white shadow-xs"
                        : "text-[#575049] hover:bg-white hover:text-[#881337]"
                    }`}
                  >
                    <span>{sec.id}</span>
                    <span className="text-[11px] opacity-80">
                      {sec.seatsTaken}/{sec.seatsMax}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-normal text-[#787067]">
              {meta.category}
            </span>
          </div>
        )}

        {/* Active Section Details */}
        {activeSection && (
          <div className="mt-3.5 rounded-2xl border border-[#EFEAE2]/90 bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-[#6B625A]">
            <p className="font-medium text-[#181512]">
              {activeSection.scheduleLabel}
            </p>
            <p className="mt-0.5 font-normal">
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
        className={`mt-5 flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#881337] focus:ring-offset-2 ${
          isEnrolled
            ? "border border-[#881337]/35 bg-[#881337]/8 text-[#881337] hover:bg-[#881337] hover:text-white hover:shadow-[0_6px_18px_rgba(136,19,55,0.22)]"
            : "bg-[#181512] text-white shadow-xs hover:bg-[#881337] hover:shadow-[0_8px_20px_rgba(136,19,55,0.25)]"
        }`}
      >
        {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
      </button>
    </article>
  );
}
