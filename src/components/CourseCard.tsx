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
  const meta = COURSE_META[code];
  const [selectedSectionId, setSelectedSectionId] = useState(
    meta?.sections[0]?.id ?? "H1"
  );

  const {
    searchQuery,
    statusFilter,
    getSortOrder,
    setHoveredCode,
    updateCourseEnrollment,
    updateCourseSection,
  } = useLoadTracker();

  const activeSection = getSection(code, selectedSectionId);

  const handleToggle = () => {
    const nextEnrolled = !isEnrolled;
    setIsEnrolled(nextEnrolled);
    updateCourseEnrollment(code, title, units, selectedSectionId, nextEnrolled);
  };

  const handleSelectSection = (sectionId: string) => {
    setSelectedSectionId(sectionId);
    if (isEnrolled) {
      updateCourseSection(code, sectionId);
    }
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
      className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
        isEnrolled
          ? "border-[#7C1D2A]/45 bg-[#FFFDFB] shadow-[0_6px_22px_rgba(124,29,42,0.08)]"
          : "border-[#E6DFD5] bg-white shadow-[0_1px_3px_rgba(28,25,23,0.04)] hover:border-[#CFC5B8] hover:shadow-[0_4px_14px_rgba(28,25,23,0.05)]"
      }`}
    >
      <div>
        {/* Top Row: Course Code + Units */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-lg border border-[#E6DFD5] bg-[#FAF8F5] px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-[#1C1917]">
              {code}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-600"
                  aria-hidden="true"
                />
                Active Load
              </span>
            )}
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-extrabold text-[#1C1917] tabular-nums">
              {units} {units === 1 ? "Unit" : "Units"}
            </p>
            {meta && (
              <p className="font-mono text-[11px] font-medium text-[#8A7F75] tabular-nums">
                {meta.lecUnits}L · {meta.labUnits}LAB
              </p>
            )}
          </div>
        </div>

        {/* Course Title */}
        <h2 className="mt-3 text-[17px] font-bold leading-snug tracking-tight text-[#1C1917]">
          {title}
        </h2>

        {/* Interactive Section Picker (H1 / H2) */}
        {meta && (
          <div className="mt-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A7F75]">
              Pick Section ({meta.sections.length} Available)
            </p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {meta.sections.map((sec) => {
                const isSelected = sec.id === selectedSectionId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(sec.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                      isSelected
                        ? "border-[#7C1D2A] bg-[#7C1D2A] text-white shadow-xs"
                        : "border-[#E6DFD5] bg-[#FAF8F5] text-[#575049] hover:border-[#C7BEB2] hover:bg-white"
                    }`}
                  >
                    <span>{sec.id}</span>
                    <span
                      className={`text-[10px] ${
                        isSelected ? "text-white/80" : "text-[#8A7F75]"
                      }`}
                    >
                      {sec.seatsTaken}/{sec.seatsMax}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Section Schedule & Room Metadata */}
        {activeSection && (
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
              <span className="font-semibold text-[#1C1917]">
                {activeSection.scheduleLabel}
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
                {activeSection.room}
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
                {activeSection.instructor}
              </span>
            </div>
          </div>
        )}

        {meta && (
          <div className="mt-3 flex items-center justify-between text-[11px] text-[#8A7F75]">
            <span>
              Pre-req:{" "}
              <span className="rounded border border-[#E6DFD5] bg-[#FAF8F5] px-1.5 py-0.5 font-mono font-semibold text-[#575049]">
                {meta.prereq}
              </span>
            </span>
            <span>{meta.category}</span>
          </div>
        )}
      </div>

      {/* Enroll / Drop Toggle Button (Exact Required Ternary Labels) */}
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
