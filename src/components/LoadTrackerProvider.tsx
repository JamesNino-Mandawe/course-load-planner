"use client";

import { createContext, useCallback, useContext, useState } from "react";
import {
  COURSE_META,
  DAYS,
  FULL_DAY_NAME,
  buildICSFile,
  detectScheduleConflicts,
  findConflictResolution,
  formatHour,
  getSection,
  type DayOfWeek,
} from "@/data/courseMeta";

export interface EnrolledCourseEntry {
  code: string;
  title: string;
  units: number;
  sectionId: string;
}

export type StatusFilter = "all" | "enrolled" | "available";
export type SortOption = "default" | "units-desc" | "units-asc" | "code-asc";

export interface CourseSummaryItem {
  id: string;
  code: string;
  title: string;
  units: number;
}

interface LoadTrackerContextValue {
  enrolledCourses: Record<string, EnrolledCourseEntry>;
  selectedSections: Record<string, string>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (filter: StatusFilter) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  hoveredCode: string | null;
  setHoveredCode: (code: string | null) => void;
  getSortOrder: (code: string) => number;
  updateCourseEnrollment: (
    code: string,
    title: string,
    units: number,
    sectionId: string,
    enrolled: boolean
  ) => void;
  selectCourseSection: (code: string, sectionId: string) => void;
}

const LoadTrackerContext = createContext<LoadTrackerContextValue | null>(null);

const RATE_PER_LEC_UNIT = 1150;
const RATE_PER_LAB_UNIT = 1850;

export function LoadTrackerProvider({
  courses,
  children,
}: {
  courses: CourseSummaryItem[];
  children: React.ReactNode;
}) {
  const [enrolledCourses, setEnrolledCourses] = useState<
    Record<string, EnrolledCourseEntry>
  >({});
  const [selectedSections, setSelectedSections] = useState<
    Record<string, string>
  >(() => {
    const initial: Record<string, string> = {};
    courses.forEach((c) => {
      initial[c.code] = COURSE_META[c.code]?.sections[0]?.id ?? "H1";
    });
    return initial;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);

  const updateCourseEnrollment = useCallback(
    (
      code: string,
      title: string,
      units: number,
      sectionId: string,
      enrolled: boolean
    ) => {
      setEnrolledCourses((prev) => {
        const next = { ...prev };
        if (enrolled) {
          next[code] = { code, title, units, sectionId };
        } else {
          delete next[code];
        }
        return next;
      });
    },
    []
  );

  const selectCourseSection = useCallback((code: string, sectionId: string) => {
    setSelectedSections((prev) => ({ ...prev, [code]: sectionId }));
    setEnrolledCourses((prev) => {
      if (!prev[code]) return prev;
      return {
        ...prev,
        [code]: { ...prev[code], sectionId },
      };
    });
  }, []);

  const sortedCodes = [...courses]
    .sort((a, b) => {
      if (sortBy === "units-desc")
        return b.units - a.units || a.code.localeCompare(b.code);
      if (sortBy === "units-asc")
        return a.units - b.units || a.code.localeCompare(b.code);
      if (sortBy === "code-asc") return a.code.localeCompare(b.code);
      return 0;
    })
    .map((c) => c.code);

  const getSortOrder = useCallback(
    (code: string) => {
      const idx = sortedCodes.indexOf(code);
      return idx === -1 ? 0 : idx;
    },
    [sortedCodes]
  );

  return (
    <LoadTrackerContext.Provider
      value={{
        enrolledCourses,
        selectedSections,
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        sortBy,
        setSortBy,
        hoveredCode,
        setHoveredCode,
        getSortOrder,
        updateCourseEnrollment,
        selectCourseSection,
      }}
    >
      {children}
    </LoadTrackerContext.Provider>
  );
}

export function useLoadTracker() {
  const ctx = useContext(LoadTrackerContext);
  if (!ctx) {
    throw new Error("useLoadTracker must be used within a LoadTrackerProvider");
  }
  return ctx;
}

export function FilterToolbar({ totalCourses }: { totalCourses: number }) {
  const {
    enrolledCourses,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
  } = useLoadTracker();

  const enrolledCount = Object.keys(enrolledCourses).length;
  const availableCount = totalCourses - enrolledCount;

  const tabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: totalCourses },
    { key: "enrolled", label: "Enrolled", count: enrolledCount },
    { key: "available", label: "Available", count: availableCount },
  ];

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#E6DFD5]/90 bg-white/85 p-3 backdrop-blur-md shadow-[0_2px_12px_rgba(28,25,23,0.03)] dark:border-white/10 dark:bg-stone-900/75">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="course-search" className="sr-only">
            Search courses
          </label>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7F75] dark:text-stone-500"
          >
            <circle cx="9" cy="9" r="6" />
            <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
          </svg>
          <input
            id="course-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search code, title, room, or instructor..."
            className="w-full rounded-xl border border-transparent bg-[#F5F1EB] py-2 pl-9 pr-14 text-sm text-[#1C1917] placeholder:text-[#8A7F75] transition-colors focus:border-[#7C1D2A]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C1D2A]/15 dark:bg-white/5 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-[#FB7185]/40 dark:focus:bg-stone-900"
          />
          {searchQuery.trim() !== "" && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[#6B625A] transition-colors hover:bg-[#E6DFD5] hover:text-[#1C1917] dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <label htmlFor="course-sort" className="sr-only">
          Sort courses
        </label>
        <select
          id="course-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="w-full sm:w-auto rounded-xl border border-transparent bg-[#F5F1EB] px-3 py-2 text-xs font-semibold text-[#1C1917] transition-colors focus:border-[#7C1D2A]/40 focus:bg-white focus:outline-none dark:bg-white/5 dark:text-stone-200 dark:focus:bg-stone-900 cursor-pointer"
        >
          <option value="default">Curriculum Order</option>
          <option value="units-desc">Units: High to Low</option>
          <option value="units-asc">Units: Low to High</option>
          <option value="code-asc">Code: A to Z</option>
        </select>
      </div>

      <div
        role="tablist"
        aria-label="Filter courses by enrollment status"
        className="grid grid-cols-3 rounded-xl bg-[#F5F1EB] p-1 dark:bg-white/5 sm:inline-flex sm:self-start"
      >
        {tabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(tab.key)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-white text-[#1C1917] shadow-[0_1px_3px_rgba(28,25,23,0.08)] dark:bg-stone-800 dark:text-white"
                  : "text-[#6B625A] hover:text-[#1C1917] dark:text-stone-400 dark:hover:text-stone-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`tabular-nums text-[11px] ${
                  active
                    ? "text-[#7C1D2A] dark:text-[#FB7185]"
                    : "text-[#8A7F75] dark:text-stone-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FilterEmptyState({
  courses,
}: {
  courses: CourseSummaryItem[];
}) {
  const {
    enrolledCourses,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
  } = useLoadTracker();

  const q = searchQuery.trim().toLowerCase();
  const visibleCount = courses.filter((course) => {
    const isEnrolled = Boolean(enrolledCourses[course.code]);
    if (statusFilter === "enrolled" && !isEnrolled) return false;
    if (statusFilter === "available" && isEnrolled) return false;
    if (q === "") return true;

    const meta = COURSE_META[course.code];
    const matchesSection =
      meta?.sections.some(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.room.toLowerCase().includes(q) ||
          s.instructor.toLowerCase().includes(q)
      ) ?? false;

    return (
      course.code.toLowerCase().includes(q) ||
      course.title.toLowerCase().includes(q) ||
      matchesSection
    );
  }).length;

  if (visibleCount > 0) return null;

  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8CFC3] bg-white/70 px-6 py-12 text-center backdrop-blur-xs dark:border-white/15 dark:bg-stone-900/50">
      <p className="text-sm font-semibold text-[#1C1917] dark:text-stone-100">
        No courses match this view
      </p>
      <p className="mt-1 max-w-sm text-xs text-[#6B625A] dark:text-stone-400">
        {statusFilter === "enrolled"
          ? "No subjects enrolled yet. Switch to All courses and select Enroll Now."
          : "Clear your search or return to All courses."}
      </p>
      <button
        type="button"
        onClick={() => {
          setSearchQuery("");
          setStatusFilter("all");
        }}
        className="mt-4 rounded-xl border border-[#D8CFC3] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#7C1D2A] hover:text-[#7C1D2A] dark:border-white/15 dark:bg-stone-800 dark:text-stone-100 dark:hover:border-[#FB7185] cursor-pointer"
      >
        Reset filters
      </button>
    </div>
  );
}

export function StudyLoadSlip({
  totalAvailableUnits,
  totalCourses,
}: {
  totalAvailableUnits: number;
  totalCourses: number;
}) {
  const { enrolledCourses, setHoveredCode, selectCourseSection } =
    useLoadTracker();
  const [copied, setCopied] = useState(false);
  const [exported, setExported] = useState(false);

  const enrolledList = Object.values(enrolledCourses);
  const enrolledCount = enrolledList.length;
  const enrolledUnits = enrolledList.reduce((sum, c) => sum + c.units, 0);

  const totalLecUnits = enrolledList.reduce(
    (sum, c) => sum + (COURSE_META[c.code]?.lecUnits ?? c.units),
    0
  );
  const totalLabUnits = enrolledList.reduce(
    (sum, c) => sum + (COURSE_META[c.code]?.labUnits ?? 0),
    0
  );
  const estimatedFee =
    totalLecUnits * RATE_PER_LEC_UNIT + totalLabUnits * RATE_PER_LAB_UNIT;

  const hoursByDay: Record<DayOfWeek, number> = {
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
  };

  enrolledList.forEach((c) => {
    const section = getSection(c.code, c.sectionId);
    section?.slots.forEach((slot) => {
      hoursByDay[slot.day] += slot.endHour - slot.startHour;
    });
  });

  const weeklyHours = DAYS.reduce((sum, d) => sum + hoursByDay[d], 0);
  const freeDays = DAYS.filter((d) => hoursByDay[d] === 0);
  const maxDayHours = Math.max(4, ...DAYS.map((d) => hoursByDay[d]));

  const progressPercent =
    totalAvailableUnits > 0
      ? Math.round((enrolledUnits / totalAvailableUnits) * 100)
      : 0;

  const conflictPairs = enrolledList.map((c) => ({
    code: c.code,
    sectionId: c.sectionId,
  }));
  const conflicts = detectScheduleConflicts(conflictPairs);
  const autoFix = findConflictResolution(conflictPairs);

  let statusLabel = "Empty";
  let statusClass =
    "border-[#E6DFD5] bg-[#FAF8F5] text-[#6B625A] dark:border-white/10 dark:bg-white/5 dark:text-stone-400";

  if (conflicts.length > 0) {
    statusLabel = "Conflict";
    statusClass =
      "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200";
  } else if (enrolledUnits > 0 && enrolledUnits < 6) {
    statusLabel = "Light Load";
    statusClass =
      "border-amber-300/80 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200";
  } else if (enrolledUnits >= 6 && enrolledUnits < totalAvailableUnits) {
    statusLabel = "Active Load";
    statusClass =
      "border-[#7C1D2A]/25 bg-[#7C1D2A]/8 text-[#7C1D2A] dark:border-[#FB7185]/35 dark:bg-[#FB7185]/15 dark:text-[#FFE4E6]";
  } else if (enrolledUnits >= totalAvailableUnits && totalAvailableUnits > 0) {
    statusLabel = "Full Load";
    statusClass =
      "border-emerald-300/80 bg-emerald-50 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-200";
  }

  const handleExportICS = () => {
    if (enrolledCount === 0) return;
    const icsContent = buildICSFile(enrolledList);
    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "citu-cpe-study-load.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2200);
  };

  const handleCopySlip = async () => {
    if (enrolledCount === 0) return;
    const lines = [
      "CIT-U BS Computer Engineering — Study Load Slip",
      `Total: ${enrolledUnits}/${totalAvailableUnits} Units (${enrolledCount}/${totalCourses} courses) · ${weeklyHours} hrs/wk`,
      ...enrolledList.map((c) => {
        const sec = getSection(c.code, c.sectionId);
        return `• ${c.code} (${c.sectionId}) ${c.title} [${c.units}u] — ${sec?.scheduleLabel ?? ""}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <aside
      aria-label="Study Load Summary Slip"
      className="rounded-2xl border border-[#E6DFD5]/90 bg-white/85 p-5 backdrop-blur-md shadow-[0_8px_30px_rgba(28,25,23,0.04)] dark:border-white/10 dark:bg-stone-900/80 lg:sticky lg:top-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold tracking-tight text-[#1C1917] dark:text-stone-100">
          Study Load Slip
        </h2>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
        >
          {statusLabel}
        </span>
      </div>

      {/* Primary Units Readout */}
      <div className="mt-4 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1.5 tabular-nums">
          <span className="text-4xl font-extrabold tracking-tight text-[#1C1917] dark:text-white">
            {enrolledUnits}
          </span>
          <span className="text-sm font-medium text-[#6B625A] dark:text-stone-400">
            / {totalAvailableUnits} units
          </span>
        </div>
        <span className="font-mono text-xs font-semibold text-[#575049] dark:text-stone-400 tabular-nums">
          {totalLecUnits}L · {totalLabUnits}LAB
        </span>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE2] dark:bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            conflicts.length > 0
              ? "bg-rose-600 dark:bg-rose-400"
              : "bg-[#7C1D2A] dark:bg-[#FB7185]"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Compact Metrics Row */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B625A] dark:text-stone-400 tabular-nums">
        <span>{weeklyHours} hrs/wk</span>
        <span>
          {enrolledCount > 0 && freeDays.length > 0
            ? `${freeDays.join(", ")} free`
            : `${enrolledCount} of ${totalCourses} courses`}
        </span>
      </div>

      {/* Mon-Fri Rhythm Bars */}
      <div className="mt-4 grid grid-cols-5 gap-2 rounded-xl bg-[#F5F1EB]/90 px-3 py-2.5 dark:bg-white/[0.04]">
        {DAYS.map((day) => {
          const hrs = hoursByDay[day];
          const barPct =
            hrs > 0 ? Math.max(20, Math.round((hrs / maxDayHours) * 100)) : 0;
          return (
            <div key={day} className="flex flex-col items-center gap-1">
              <div className="flex h-7 w-full items-end rounded bg-[#E6DFD5]/70 p-0.5 dark:bg-white/8">
                <div
                  className={`w-full rounded-[3px] transition-all duration-300 ${
                    hrs > 0
                      ? "bg-[#7C1D2A] dark:bg-[#FB7185]"
                      : "bg-transparent"
                  }`}
                  style={{ height: `${barPct}%` }}
                />
              </div>
              <span className="font-mono text-[10px] font-semibold text-[#6B625A] dark:text-stone-400">
                {day}
              </span>
            </div>
          );
        })}
      </div>

      {/* Conflict Alert with One-Click Auto-Fix */}
      {enrolledCount > 0 && (
        <div
          className={`mt-4 rounded-xl border px-3 py-2.5 text-xs ${
            conflicts.length === 0
              ? "border-emerald-200/90 bg-emerald-50/70 text-emerald-950 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200"
              : "border-rose-300 bg-rose-50/90 text-rose-950 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-100"
          }`}
        >
          {conflicts.length === 0 ? (
            <div className="flex items-center gap-2 font-semibold">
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
              <span>Zero schedule conflicts</span>
            </div>
          ) : (
            <div>
              <p className="font-bold">
                Overlap: {conflicts.map((c) => c.pairLabel).join(", ")}
              </p>
              {autoFix && (
                <button
                  type="button"
                  onClick={() =>
                    selectCourseSection(autoFix.code, autoFix.targetSectionId)
                  }
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-rose-800 dark:bg-rose-500 dark:hover:bg-rose-400 cursor-pointer"
                >
                  Auto-Fix: Switch {autoFix.code} to {autoFix.targetSectionId}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected Courses */}
      <div className="mt-5 border-t border-[#EFEAE2] pt-4 dark:border-white/10">
        {enrolledCount === 0 ? (
          <p className="py-4 text-center text-xs leading-relaxed text-[#8A7F75] dark:text-stone-400">
            Select <strong className="text-[#1C1917] dark:text-stone-200">Enroll Now</strong> on any course card to build your study load and export your calendar.
          </p>
        ) : (
          <>
            <ul className="space-y-2">
              {enrolledList.map((course) => {
                const sec = getSection(course.code, course.sectionId);
                const meta = COURSE_META[course.code];
                const hasConflict = conflicts.some((c) =>
                  c.codes.includes(course.code)
                );
                return (
                  <li
                    key={course.code}
                    onMouseEnter={() => setHoveredCode(course.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2 transition-colors ${
                      hasConflict
                        ? "border-rose-300 bg-rose-50/70 dark:border-rose-500/40 dark:bg-rose-500/10"
                        : "border-transparent bg-[#F5F1EB]/75 hover:border-[#D8CFC3] dark:bg-white/[0.04] dark:hover:border-white/15"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            hasConflict
                              ? "bg-rose-600"
                              : (meta?.accentDot ?? "bg-[#7C1D2A]")
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs font-bold text-[#1C1917] dark:text-stone-100">
                          {course.code}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#8A7F75] dark:text-stone-400">
                          {course.sectionId}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-medium text-[#575049] dark:text-stone-300">
                        {course.title}
                      </p>
                      {sec && (
                        <p className="text-[11px] text-[#8A7F75] dark:text-stone-500">
                          {sec.scheduleLabel}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-[#1C1917] dark:text-stone-200 tabular-nums">
                      {course.units}u
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex items-center justify-between border-t border-[#EFEAE2] pt-3 text-xs dark:border-white/10">
              <span className="text-[#6B625A] dark:text-stone-400">
                Est. Tuition &amp; Lab
              </span>
              <span className="font-mono font-bold text-[#1C1917] dark:text-stone-100 tabular-nums">
                ₱{estimatedFee.toLocaleString("en-PH")}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Export Actions */}
      <div className="mt-4 space-y-2 print:hidden">
        <button
          type="button"
          onClick={handleExportICS}
          disabled={enrolledCount === 0}
          className="flex w-full min-h-10 items-center justify-center gap-2 rounded-xl bg-[#7C1D2A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#611520] disabled:cursor-not-allowed disabled:bg-[#E6DFD5] disabled:text-[#8A7F75] dark:bg-[#E11D48] dark:hover:bg-[#BE123C] dark:disabled:bg-white/10 dark:disabled:text-stone-500 cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            className="h-4 w-4"
          >
            <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
            <path
              d="M6.5 2.5v3M13.5 2.5v3M10 9.5v4m0 0-2-2m2 2 2-2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{exported ? "Downloaded .ics File" : "Export Calendar (.ics)"}</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopySlip}
            disabled={enrolledCount === 0}
            className="min-h-9 rounded-xl border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#7C1D2A]/40 hover:text-[#7C1D2A] disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/5 dark:text-stone-200 dark:hover:border-white/25 cursor-pointer"
          >
            {copied ? "Copied" : "Copy Slip"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={enrolledCount === 0}
            className="min-h-9 rounded-xl border border-[#E6DFD5] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#7C1D2A]/40 hover:text-[#7C1D2A] disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-white/5 dark:text-stone-200 dark:hover:border-white/25 cursor-pointer"
          >
            Print Slip
          </button>
        </div>
      </div>
    </aside>
  );
}

const COMPACT_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
const FULL_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const ROW_HEIGHT = 48;

export function WeeklySchedule() {
  const { enrolledCourses, hoveredCode } = useLoadTracker();
  const [rangeMode, setRangeMode] = useState<"compact" | "full">("compact");

  const enrolledList = Object.values(enrolledCourses);
  const conflicts = detectScheduleConflicts(
    enrolledList.map((c) => ({ code: c.code, sectionId: c.sectionId }))
  );

  const weeklyHours = enrolledList.reduce((sum, c) => {
    const slots = getSection(c.code, c.sectionId)?.slots ?? [];
    return (
      sum + slots.reduce((s, slot) => s + (slot.endHour - slot.startHour), 0)
    );
  }, 0);

  const hoursList = rangeMode === "compact" ? COMPACT_HOURS : FULL_HOURS;
  const startHour = hoursList[0];

  const entriesByDay: Record<
    DayOfWeek,
    {
      code: string;
      sectionId: string;
      title: string;
      room: string;
      startHour: number;
      endHour: number;
      accentLight: string;
      accentDark: string;
      hasConflict: boolean;
    }[]
  > = {
    Mon: [],
    Tue: [],
    Wed: [],
    Thu: [],
    Fri: [],
  };

  enrolledList.forEach((course) => {
    const meta = COURSE_META[course.code];
    const sec = getSection(course.code, course.sectionId);
    if (!meta || !sec) return;
    const hasConflict = conflicts.some((c) => c.codes.includes(course.code));
    sec.slots.forEach((slot) => {
      entriesByDay[slot.day].push({
        code: course.code,
        sectionId: course.sectionId,
        title: course.title,
        room: sec.room,
        startHour: slot.startHour,
        endHour: slot.endHour,
        accentLight: meta.accentLight,
        accentDark: meta.accentDark,
        hasConflict,
      });
    });
  });

  DAYS.forEach((day) => {
    entriesByDay[day].sort((a, b) => a.startHour - b.startHour);
  });

  return (
    <section
      aria-label="Weekly Class Schedule"
      className="mt-8 rounded-2xl border border-[#E6DFD5]/90 bg-white/85 p-4 sm:p-6 backdrop-blur-md shadow-[0_8px_30px_rgba(28,25,23,0.04)] dark:border-white/10 dark:bg-stone-900/80"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] pb-4 dark:border-white/10">
        <div className="flex items-center gap-3">
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#1C1917] dark:text-stone-100">
            Weekly Timetable
          </h2>
          <span className="rounded-full bg-[#F5F1EB] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#575049] dark:bg-white/10 dark:text-stone-300 tabular-nums">
            {weeklyHours} hrs/wk
          </span>
        </div>

        <div
          role="group"
          aria-label="Timetable range"
          className="hidden md:inline-flex rounded-xl bg-[#F5F1EB] p-1 dark:bg-white/5 print:hidden"
        >
          <button
            type="button"
            onClick={() => setRangeMode("compact")}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
              rangeMode === "compact"
                ? "bg-white text-[#1C1917] shadow-xs dark:bg-stone-800 dark:text-white"
                : "text-[#6B625A] hover:text-[#1C1917] dark:text-stone-400"
            }`}
          >
            Compact
          </button>
          <button
            type="button"
            onClick={() => setRangeMode("full")}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
              rangeMode === "full"
                ? "bg-white text-[#1C1917] shadow-xs dark:bg-stone-800 dark:text-white"
                : "text-[#6B625A] hover:text-[#1C1917] dark:text-stone-400"
            }`}
          >
            Full Day
          </button>
        </div>
      </div>

      {/* Mobile Day Agenda (zero horizontal scrolling) */}
      <div className="mt-4 space-y-2.5 md:hidden">
        {enrolledList.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#8A7F75] dark:text-stone-400">
            Enroll in courses above to plot your weekly schedule.
          </p>
        ) : (
          DAYS.map((day) => {
            const items = entriesByDay[day];
            if (items.length === 0) return null;
            return (
              <div
                key={day}
                className="rounded-xl bg-[#F5F1EB]/75 p-3 dark:bg-white/[0.04]"
              >
                <p className="text-xs font-bold text-[#575049] dark:text-stone-300">
                  {FULL_DAY_NAME[day]}
                </p>
                <div className="mt-2 space-y-2">
                  {items.map((item) => (
                    <div
                      key={`${day}-${item.code}`}
                      className={`rounded-lg border px-3 py-2 ${
                        item.hasConflict
                          ? "border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-500/50 dark:bg-rose-500/20 dark:text-rose-100"
                          : `${item.accentLight} ${item.accentDark}`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold">
                          {item.code} · {item.sectionId}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums">
                          {formatHour(item.startHour)} –{" "}
                          {formatHour(item.endHour)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold">
                        {item.title}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop 5-Day Timetable */}
      <div className="mt-4 hidden md:block">
        <div className="grid grid-cols-[76px_repeat(5,minmax(0,1fr))] border-b border-[#EFEAE2] pb-2 text-xs font-semibold text-[#575049] dark:border-white/10 dark:text-stone-400">
          <div className="pl-1 text-[#8A7F75] dark:text-stone-500">Time</div>
          {DAYS.map((day) => (
            <div key={day} className="text-center">
              {FULL_DAY_NAME[day]}
            </div>
          ))}
        </div>

        <div className="relative grid grid-cols-[76px_repeat(5,minmax(0,1fr))]">
          <div>
            {hoursList.map((hour) => (
              <div
                key={hour}
                style={{ height: ROW_HEIGHT }}
                className="flex items-start pr-3 pt-1 text-right font-mono text-[11px] text-[#8A7F75] dark:text-stone-500 tabular-nums"
              >
                {formatHour(hour)}
              </div>
            ))}
          </div>

          {DAYS.map((day) => (
            <div
              key={day}
              className="relative border-l border-[#EFEAE2] dark:border-white/8"
              style={{ height: hoursList.length * ROW_HEIGHT }}
            >
              {hoursList.map((hour) => (
                <div
                  key={hour}
                  style={{ height: ROW_HEIGHT }}
                  className="border-b border-[#F3EFE9] dark:border-white/[0.05]"
                />
              ))}

              {entriesByDay[day].map((item, idx) => {
                const clampedStart = Math.max(startHour, item.startHour);
                const top = (clampedStart - startHour) * ROW_HEIGHT + 2;
                const height = Math.max(
                  36,
                  (item.endHour - clampedStart) * ROW_HEIGHT - 4
                );
                const isHovered = hoveredCode === item.code;
                const offsetX =
                  item.hasConflict && idx > 0 ? "left-3 right-1" : "inset-x-1.5";

                return (
                  <div
                    key={`${day}-${item.code}`}
                    style={{ top, height }}
                    className={`absolute ${offsetX} overflow-hidden rounded-lg border px-2 py-1.5 transition-all duration-200 ${
                      item.hasConflict
                        ? "border-rose-500 bg-rose-100/95 text-rose-950 dark:border-rose-400 dark:bg-rose-500/25 dark:text-rose-100"
                        : `${item.accentLight} ${item.accentDark}`
                    } ${
                      isHovered
                        ? "ring-2 ring-[#7C1D2A] dark:ring-[#FB7185] shadow-md scale-[1.01] z-20"
                        : "z-10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-mono text-[11px] font-bold leading-tight">
                        {item.code}
                      </p>
                      <span className="font-mono text-[10px] font-semibold opacity-75">
                        {item.sectionId}
                      </span>
                    </div>
                    <p className="truncate text-[11px] font-semibold leading-snug">
                      {item.title}
                    </p>
                    <p className="truncate text-[10px] opacity-80 tabular-nums">
                      {formatHour(item.startHour)}–{formatHour(item.endHour)}
                    </p>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {enrolledList.length === 0 && (
          <p className="mt-3 text-center text-xs text-[#8A7F75] dark:text-stone-500">
            Enroll in courses above to plot your Monday–Friday timetable.
          </p>
        )}
      </div>
    </section>
  );
}
