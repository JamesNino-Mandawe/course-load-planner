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
      className={`group flex flex-col justify-between rounded-3xl border p-6 sm:p-7 backdrop-blur-2xl transition-all duration-200 ${
        isEnrolled
          ? "border-[#38BDF8] bg-[#0D1C52]/92 shadow-[0_18px_50px_rgba(14,165,233,0.28)] ring-2 ring-[#38BDF8]/30 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(56,189,248,0.4)]"
          : "border-[#38BDF8]/25 bg-[#0A143A]/85 shadow-[0_14px_38px_rgba(2,6,23,0.55)] hover:-translate-y-1.5 hover:border-[#38BDF8]/80 hover:bg-[#0D1A4C]/92 hover:ring-2 hover:ring-[#38BDF8]/25 hover:shadow-[0_22px_54px_rgba(37,99,235,0.34)]"
      }`}
    >
      <div>
        {/* Top Row: Code + Active Load Badge + Units */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/15 px-3 py-1 font-mono text-sm font-black tracking-wider text-[#7DD3FC] transition-all group-hover:border-[#38BDF8] group-hover:bg-[#38BDF8] group-hover:text-[#060B22]">
              {code}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-200">
                <span
                  className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
                  aria-hidden="true"
                />
                Active Load
              </span>
            )}
          </div>

          <div className="shrink-0 text-right tabular-nums">
            <p className="text-lg font-black text-white">
              {units} {units === 1 ? "Unit" : "Units"}
            </p>
            {meta && (
              <p className="font-mono text-xs font-bold text-[#93C5FD]">
                {meta.lecUnits}L · {meta.labUnits}LAB
              </p>
            )}
          </div>
        </div>

        {/* Course Title */}
        <h2 className="mt-4 text-2xl sm:text-[26px] font-black leading-tight tracking-tight text-white transition-colors group-hover:text-[#7DD3FC]">
          {title}
        </h2>

        {/* Interactive Section Switcher (H1 / H2) */}
        {meta && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-white/10 bg-[#060C28] p-1">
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
                        ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_4px_12px_rgba(14,165,233,0.45)]"
                        : "text-[#93C5FD] hover:bg-white/10 hover:text-white"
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

            <span className="text-xs font-bold uppercase tracking-wider text-[#93C5FD]">
              {meta.category}
            </span>
          </div>
        )}

        {/* Active Section Details */}
        {activeSection && (
          <div className="mt-4 flex flex-col gap-1 rounded-2xl border border-white/10 bg-[#060C28]/80 px-4 py-3.5 text-sm transition-colors group-hover:border-[#38BDF8]/35">
            <p className="font-extrabold text-white">
              {activeSection.scheduleLabel}
            </p>
            <p className="text-xs font-semibold text-[#BFDBFE]">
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
        className={`mt-6 flex w-full min-h-13 items-center justify-center rounded-xl px-4 py-3 text-base font-extrabold transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#38BDF8] focus:ring-offset-2 focus:ring-offset-[#0A143A] ${
          isEnrolled
            ? "border-2 border-[#38BDF8] bg-[#38BDF8]/15 text-[#E0F2FE] hover:bg-[#38BDF8] hover:text-[#060B22] hover:shadow-[0_10px_28px_rgba(56,189,248,0.45)]"
            : "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_24px_rgba(37,99,235,0.45)] hover:brightness-110 hover:shadow-[0_12px_32px_rgba(56,189,248,0.55)]"
        }`}
      >
        {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
      </button>
    </article>
  );
}
