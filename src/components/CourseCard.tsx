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
      className={`group relative flex flex-col gap-5 rounded-3xl border p-5 sm:p-6 backdrop-blur-2xl transition-all duration-200 xl:flex-row xl:items-center xl:justify-between ${
        isEnrolled
          ? "border-[#38BDF8] bg-[#0D1E57]/92 shadow-[0_14px_44px_rgba(14,165,233,0.28)] ring-2 ring-[#38BDF8]/30 hover:-translate-y-0.5 hover:shadow-[0_20px_54px_rgba(56,189,248,0.4)]"
          : "border-[#38BDF8]/25 bg-[#0A143A]/85 shadow-[0_12px_36px_rgba(2,6,23,0.55)] hover:-translate-y-0.5 hover:border-[#38BDF8]/80 hover:bg-[#0D1A4C]/92 hover:ring-2 hover:ring-[#38BDF8]/20 hover:shadow-[0_18px_48px_rgba(37,99,235,0.34)]"
      }`}
    >
      {/* Left Zone: Identity, Title & Units */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-lg border border-[#38BDF8]/45 bg-[#38BDF8]/15 px-3 py-1 font-mono text-sm font-black tracking-wider text-[#7DD3FC] transition-all group-hover:border-[#38BDF8] group-hover:bg-[#38BDF8] group-hover:text-[#060B22]">
            {code}
          </span>
          <span className="rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 font-mono text-xs font-extrabold text-white tabular-nums">
            {units} {units === 1 ? "Unit" : "Units"}
            {meta ? ` · ${meta.lecUnits}L ${meta.labUnits}LAB` : ""}
          </span>
          {isEnrolled && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-200">
              <span
                className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
                aria-hidden="true"
              />
              Active Load
            </span>
          )}
        </div>

        <h2 className="mt-3 text-2xl sm:text-[26px] font-black leading-tight tracking-tight text-white transition-colors group-hover:text-[#7DD3FC]">
          {title}
        </h2>

        {activeSection && (
          <p className="mt-2 text-sm font-semibold text-[#BFDBFE]">
            <strong className="font-extrabold text-white">
              {activeSection.scheduleLabel}
            </strong>{" "}
            · {activeSection.room} · {activeSection.instructor}
          </p>
        )}
      </div>

      {/* Right Zone: Section Picker + Primary Enroll Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center xl:shrink-0">
        {meta && (
          <div className="inline-flex self-start sm:self-auto rounded-xl border border-white/12 bg-[#060C28] p-1">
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
        )}

        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={isEnrolled}
          className={`flex min-h-12 w-full sm:w-52 items-center justify-center rounded-xl px-5 py-3 text-sm sm:text-base font-extrabold transition-all duration-150 cursor-pointer hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#38BDF8] focus:ring-offset-2 focus:ring-offset-[#0A143A] ${
            isEnrolled
              ? "border-2 border-[#38BDF8] bg-[#38BDF8]/15 text-[#E0F2FE] hover:bg-[#38BDF8] hover:text-[#060B22] hover:shadow-[0_10px_28px_rgba(56,189,248,0.45)]"
              : "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_8px_24px_rgba(37,99,235,0.45)] hover:brightness-110 hover:shadow-[0_12px_32px_rgba(56,189,248,0.55)]"
          }`}
        >
          {isEnrolled ? "Enrolled (Click to Drop)" : "Enroll Now"}
        </button>
      </div>
    </article>
  );
}
