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
      className={`group relative flex flex-col gap-5 rounded-3xl border p-5 sm:p-6 backdrop-blur-xl transition-all duration-200 xl:flex-row xl:items-center xl:justify-between ${
        isEnrolled
          ? "border-[#1D4ED8] bg-white shadow-[0_12px_34px_rgba(29,78,216,0.12)] ring-2 ring-[#1D4ED8]/15 hover:-translate-y-0.5 hover:shadow-[0_16px_42px_rgba(29,78,216,0.18)]"
          : "border-[#DCE6F2] bg-white/95 shadow-[0_6px_22px_rgba(15,23,42,0.04)] hover:-translate-y-0.5 hover:border-[#60A5FA] hover:ring-2 hover:ring-[#3B82F6]/15 hover:shadow-[0_14px_34px_rgba(29,78,216,0.1)]"
      }`}
    >
      {/* Left Zone: Identity, Title & Schedule */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-lg bg-[#EFF6FF] px-3 py-1 font-mono text-sm font-black tracking-wider text-[#1D4ED8] transition-colors group-hover:bg-[#1D4ED8] group-hover:text-white">
            {code}
          </span>
          <span className="rounded-lg border border-[#E2ECF7] bg-[#F8FAFC] px-2.5 py-1 font-mono text-xs font-extrabold text-[#334155] tabular-nums">
            {units} {units === 1 ? "Unit" : "Units"}
            {meta ? ` · ${meta.lecUnits}L ${meta.labUnits}LAB` : ""}
          </span>
          {isEnrolled && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-800">
              <span
                className="h-2 w-2 rounded-full bg-emerald-600"
                aria-hidden="true"
              />
              Active Load
            </span>
          )}
        </div>

        <h2 className="mt-3 text-2xl sm:text-[26px] font-black leading-tight tracking-tight text-[#0F172A] transition-colors group-hover:text-[#1D4ED8]">
          {title}
        </h2>

        {activeSection && (
          <p className="mt-2 text-sm font-semibold text-[#475569]">
            <strong className="font-extrabold text-[#0F172A]">
              {activeSection.scheduleLabel}
            </strong>{" "}
            · {activeSection.room} · {activeSection.instructor}
          </p>
        )}
      </div>

      {/* Right Zone: Section Switcher + Primary Enroll Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center xl:shrink-0">
        {meta && (
          <div className="inline-flex self-start sm:self-auto rounded-xl border border-[#E2ECF7] bg-[#F4F8FD] p-1">
            {meta.sections.map((sec) => {
              const isSelected = sec.id === selectedSectionId;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => selectCourseSection(code, sec.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-extrabold transition-all duration-150 cursor-pointer tabular-nums active:scale-[0.97] ${
                    isSelected
                      ? "bg-[#1D4ED8] text-white shadow-xs"
                      : "text-[#475569] hover:bg-white hover:text-[#1D4ED8]"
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
        )}

        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={isEnrolled}
          className={`flex min-h-12 w-full sm:w-52 items-center justify-center rounded-xl px-5 py-3 text-sm sm:text-base font-extrabold transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:ring-offset-2 ${
            isEnrolled
              ? "border-2 border-[#1D4ED8]/40 bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white hover:shadow-[0_8px_20px_rgba(29,78,216,0.25)]"
              : "bg-[#0F172A] text-white shadow-xs hover:bg-[#1D4ED8] hover:shadow-[0_10px_24px_rgba(29,78,216,0.28)]"
          }`}
        >
          {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
        </button>
      </div>
    </article>
  );
}
