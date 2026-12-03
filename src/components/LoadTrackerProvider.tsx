"use client";

import { createContext, useCallback, useContext, useState } from "react";
import {
  COURSE_META,
  DAYS,
  FULL_DAY_NAME,
  buildVisualSlipHTML,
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
export type WorkspaceView = "catalog" | "schedule";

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
  activeView: WorkspaceView;
  setActiveView: (view: WorkspaceView) => void;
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
  const [activeView, setActiveView] = useState<WorkspaceView>("catalog");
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
        activeView,
        setActiveView,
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

export function StudioCommandStrip({
  totalAvailableUnits,
  totalCourses,
}: {
  totalAvailableUnits: number;
  totalCourses: number;
}) {
  const { enrolledCourses, activeView, setActiveView, selectCourseSection } =
    useLoadTracker();
  const [copied, setCopied] = useState(false);
  const [downloadedSlip, setDownloadedSlip] = useState(false);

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
    const sec = getSection(c.code, c.sectionId);
    sec?.slots.forEach((slot) => {
      hoursByDay[slot.day] += slot.endHour - slot.startHour;
    });
  });

  const weeklyHours = DAYS.reduce((sum, d) => sum + hoursByDay[d], 0);
  const freeDays = DAYS.filter((d) => hoursByDay[d] === 0);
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

  const handleDownloadSlip = () => {
    if (enrolledCount === 0) return;
    const htmlContent = buildVisualSlipHTML(enrolledList, totalAvailableUnits);
    const blob = new Blob([htmlContent], {
      type: "text/html;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "citu-cpe-study-load-slip.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadedSlip(true);
    setTimeout(() => setDownloadedSlip(false), 2200);
  };

  const handleCopySlip = async () => {
    if (enrolledCount === 0) return;
    const lines = [
      "CIT University BS Computer Engineering Study Load Slip",
      `Total: ${enrolledUnits} of ${totalAvailableUnits} Units (${enrolledCount} of ${totalCourses} courses) · ${weeklyHours} hrs per week`,
      ...enrolledList.map((c) => {
        const sec = getSection(c.code, c.sectionId);
        return `• ${c.code} (${c.sectionId}) ${c.title} [${c.units} Units] · ${sec?.scheduleLabel ?? ""}`;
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

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (progressPercent / 100) * ringCircumference;

  return (
    <aside
      aria-label="Live Study Load Summary"
      className="relative flex flex-col overflow-hidden rounded-3xl border border-[#E4DDD2]/90 bg-white/92 p-5 sm:p-6 backdrop-blur-md shadow-[0_12px_36px_rgba(24,21,18,0.06)] transition-all duration-300 hover:border-[#881337]/35 hover:shadow-[0_16px_42px_rgba(136,19,55,0.1)]"
    >
      <div>
        {/* Circular Load Ring + Status */}
        <div className="flex items-center gap-4">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="h-24 w-24 -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                fill="none"
                stroke="#EFEAE2"
                strokeWidth="7"
              />
              <circle
                cx="50"
                cy="50"
                r={ringRadius}
                fill="none"
                stroke={conflicts.length > 0 ? "#DC2626" : "#881337"}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="font-mono text-2xl font-bold leading-none text-[#181512]">
                {enrolledUnits}
              </span>
              <span className="mt-0.5 font-mono text-[11px] font-medium text-[#787067]">
                of {totalAvailableUnits}u
              </span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#881337]">
              Active Load
            </p>
            <p className="mt-1 text-xl font-bold tracking-tight text-[#181512]">
              {enrolledCount === 0
                ? "Standby"
                : conflicts.length > 0
                  ? "Clash Alert"
                  : enrolledUnits >= totalAvailableUnits
                    ? "Full Load"
                    : "In Progress"}
            </p>
            <p className="mt-0.5 font-mono text-xs font-normal text-[#787067] tabular-nums">
              {totalLecUnits}L · {totalLabUnits}LAB · {progressPercent}%
            </p>
          </div>
        </div>

        {/* 2x2 Calm Telemetry Bento */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-[#EFEAE2] bg-[#FAF7F2] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337]/30 hover:bg-[#F7F1EB]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#787067]">
              Weekly Hours
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#181512] tabular-nums">
              {weeklyHours} hrs
            </p>
          </div>

          <div className="rounded-2xl border border-[#EFEAE2] bg-[#FAF7F2] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337]/30 hover:bg-[#F7F1EB]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#787067]">
              Courses
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#181512] tabular-nums">
              {enrolledCount} / {totalCourses}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EFEAE2] bg-[#FAF7F2] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337]/30 hover:bg-[#F7F1EB]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#787067]">
              Free Days
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-[#181512]">
              {enrolledCount === 0
                ? "Mon to Fri"
                : freeDays.length > 0
                  ? freeDays.slice(0, 2).join(", ")
                  : "None"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EFEAE2] bg-[#FAF7F2] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337]/30 hover:bg-[#F7F1EB]">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#787067]">
              Assessment
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#181512] tabular-nums">
              ₱{estimatedFee.toLocaleString("en-PH")}
            </p>
          </div>
        </div>

        {/* Enrolled Subjects Quick List — compact at first, expands naturally as courses are added */}
        <div className="mt-4 border-t border-[#EFEAE2] pt-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#787067]">
              Selected Subjects
            </p>
            <span className="font-mono text-[11px] font-semibold text-[#787067] tabular-nums">
              {enrolledCount}
            </span>
          </div>
          {enrolledCount === 0 ? (
            <p className="mt-1.5 text-xs text-[#8A7F75]">
              None selected yet. Click Enroll Now on any course.
            </p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {enrolledList.map((course) => (
                <li
                  key={course.code}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#EFEAE2] bg-[#FAF7F2] px-3 py-2 text-xs transition-all duration-150 hover:border-[#881337]/30"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-[#881337]">
                      {course.code}
                    </span>
                    <span className="ml-1.5 font-mono text-[11px] text-[#787067]">
                      {course.sectionId}
                    </span>
                    <p className="truncate font-medium text-[#181512]">
                      {course.title}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono font-semibold text-[#181512] tabular-nums">
                    {course.units}u
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Conflict Smart Fix Card */}
        {conflicts.length > 0 && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/90 p-3.5 text-xs text-rose-950">
            <p className="font-semibold">
              Clash: {conflicts.map((c) => c.pairLabel).join(", ")}
            </p>
            {autoFix && (
              <button
                type="button"
                onClick={() =>
                  selectCourseSection(autoFix.code, autoFix.targetSectionId)
                }
                className="mt-2.5 w-full rounded-xl bg-rose-700 px-3 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-rose-800 active:scale-[0.98] cursor-pointer"
              >
                Smart Fix: Switch {autoFix.code} to {autoFix.targetSectionId}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Action Controls snug below selected subjects */}
      <div className="mt-4 space-y-2 border-t border-[#EFEAE2] pt-4 print:hidden">
        <button
          type="button"
          onClick={handleDownloadSlip}
          disabled={enrolledCount === 0}
          className="flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-[#881337] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(136,19,55,0.2)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#6E0E2B] hover:shadow-[0_8px_20px_rgba(136,19,55,0.28)] active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#E7E0D6] disabled:text-[#8A7F75] disabled:shadow-none cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            className="h-4 w-4"
          >
            <path
              d="M10 3.5v9m0 0-3-3m3 3 3-3M4 14.5v1a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{downloadedSlip ? "Downloaded" : "Download"}</span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopySlip}
            disabled={enrolledCount === 0}
            className="min-h-10 rounded-xl border border-[#DFD6C9] bg-white px-3 py-2 text-sm font-medium text-[#181512] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337]/50 hover:bg-[#FAF7F2] hover:text-[#881337] active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            {copied ? "Copied" : "Copy"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeView !== "schedule") setActiveView("schedule");
              setTimeout(() => window.print(), 120);
            }}
            disabled={enrolledCount === 0}
            className="min-h-10 rounded-xl border border-[#DFD6C9] bg-white px-3 py-2 text-sm font-medium text-[#181512] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337]/50 hover:bg-[#FAF7F2] hover:text-[#881337] active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
          >
            Print
          </button>
        </div>
      </div>
    </aside>
  );
}

export function WorkspaceSwitchBar({
  totalCourses,
}: {
  totalCourses: number;
}) {
  const {
    enrolledCourses,
    activeView,
    setActiveView,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
  } = useLoadTracker();

  const enrolledCount = Object.keys(enrolledCourses).length;

  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between print:hidden">
      {/* Primary View Switcher */}
      <div
        role="tablist"
        aria-label="Workspace view"
        className="inline-flex shrink-0 rounded-2xl border border-[#E4DDD2]/90 bg-white/88 p-1.5 backdrop-blur-md shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === "catalog"}
          onClick={() => setActiveView("catalog")}
          className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 cursor-pointer ${
            activeView === "catalog"
              ? "bg-[#181512] text-white shadow-xs"
              : "text-[#575049] hover:bg-[#FAF7F2] hover:text-[#881337]"
          }`}
        >
          <span>Course Catalog</span>
          <span className="font-mono text-xs opacity-80">{totalCourses}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === "schedule"}
          onClick={() => setActiveView("schedule")}
          className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 cursor-pointer ${
            activeView === "schedule"
              ? "bg-[#181512] text-white shadow-xs"
              : "text-[#575049] hover:bg-[#FAF7F2] hover:text-[#881337]"
          }`}
        >
          <span>Weekly Timetable</span>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
              activeView === "schedule"
                ? "bg-white/20 text-white"
                : enrolledCount > 0
                  ? "bg-[#881337]/12 text-[#881337]"
                  : "bg-[#F3EFE9] text-[#787067]"
            }`}
          >
            {enrolledCount}
          </span>
        </button>
      </div>

      {/* Inline Search, Filter & Sort */}
      {activeView === "catalog" && (
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center xl:justify-end">
          <div className="relative flex-1 min-w-[180px] sm:max-w-[240px]">
            <label htmlFor="course-search" className="sr-only">
              Search courses
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7F75]"
            >
              <circle cx="9" cy="9" r="6" />
              <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
            </svg>
            <input
              id="course-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses"
              className="w-full rounded-xl border border-[#E4DDD2]/90 bg-white/90 py-2.5 pl-9 pr-11 text-sm font-normal text-[#181512] placeholder:text-[#9A8F84] backdrop-blur-md transition-all hover:border-[#C7BEB2] focus:border-[#881337] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#881337]/12"
            />
            {searchQuery.trim() !== "" && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-[#6B625A] hover:bg-[#F3EFE9] hover:text-[#181512] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Filter by enrollment status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="flex-1 sm:flex-none rounded-xl border border-[#E4DDD2]/90 bg-white/90 px-3 py-2.5 text-sm font-medium text-[#181512] backdrop-blur-md transition-all hover:border-[#C7BEB2] focus:border-[#881337] focus:outline-none focus:ring-2 focus:ring-[#881337]/12 cursor-pointer"
            >
              <option value="all">All ({totalCourses})</option>
              <option value="enrolled">Enrolled ({enrolledCount})</option>
              <option value="available">
                Available ({totalCourses - enrolledCount})
              </option>
            </select>

            <select
              aria-label="Sort courses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-none rounded-xl border border-[#E4DDD2]/90 bg-white/90 px-3 py-2.5 text-sm font-medium text-[#181512] backdrop-blur-md transition-all hover:border-[#C7BEB2] focus:border-[#881337] focus:outline-none focus:ring-2 focus:ring-[#881337]/12 cursor-pointer"
            >
              <option value="default">Default</option>
              <option value="units-desc">Highest Units</option>
              <option value="units-asc">Lowest Units</option>
              <option value="code-asc">Alphabetical</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

export function CatalogViewShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { activeView } = useLoadTracker();
  // Kept mounted via CSS hidden so every CourseCard preserves its independent useState(false)
  return (
    <div
      className={activeView === "catalog" ? "h-full print:hidden" : "hidden"}
    >
      {children}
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
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D8CFC3] bg-white/90 px-6 py-14 text-center">
      <p className="text-base font-semibold text-[#181512]">
        No courses match your current filter
      </p>
      <p className="mt-1.5 max-w-sm text-sm font-normal text-[#6B625A]">
        Reset your search or status filter to view all four CIT University CPE
        courses.
      </p>
      <button
        type="button"
        onClick={() => {
          setSearchQuery("");
          setStatusFilter("all");
        }}
        className="mt-4 rounded-xl bg-[#181512] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#881337] cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );
}

const COMPACT_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
const FULL_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const ROW_HEIGHT = 58;

export function TimetableAndSlipPanel({
  totalAvailableUnits,
}: {
  totalAvailableUnits: number;
}) {
  const {
    enrolledCourses,
    activeView,
    setActiveView,
    hoveredCode,
    setHoveredCode,
  } = useLoadTracker();
  const [rangeMode, setRangeMode] = useState<"compact" | "full">("compact");

  const enrolledList = Object.values(enrolledCourses);
  const enrolledUnits = enrolledList.reduce((sum, c) => sum + c.units, 0);
  const conflicts = detectScheduleConflicts(
    enrolledList.map((c) => ({ code: c.code, sectionId: c.sectionId }))
  );

  const hoursByDay: Record<DayOfWeek, number> = {
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
  };
  enrolledList.forEach((c) => {
    const sec = getSection(c.code, c.sectionId);
    sec?.slots.forEach((slot) => {
      hoursByDay[slot.day] += slot.endHour - slot.startHour;
    });
  });

  const maxDayHours = Math.max(4, ...DAYS.map((d) => hoursByDay[d]));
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
  > = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };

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
    <div
      className={
        activeView === "schedule"
          ? "space-y-6"
          : "hidden print:block print:mt-6 print:space-y-6"
      }
    >
      {/* Solid Warm White Weekly Timetable */}
      <section
        aria-label="Weekly Class Schedule"
        className="rounded-3xl border border-[#E4DDD2] bg-white p-5 sm:p-6 shadow-[0_10px_34px_rgba(24,21,18,0.05)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] pb-4">
          <h2 className="text-lg font-bold tracking-tight text-[#181512]">
            Weekly Class Timetable
          </h2>

          <div
            role="group"
            aria-label="Timetable range"
            className="hidden md:inline-flex rounded-xl bg-[#F5F1EB] p-1 print:hidden"
          >
            <button
              type="button"
              onClick={() => setRangeMode("compact")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                rangeMode === "compact"
                  ? "bg-white text-[#181512] shadow-xs"
                  : "text-[#6B625A] hover:text-[#881337]"
              }`}
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setRangeMode("full")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                rangeMode === "full"
                  ? "bg-white text-[#181512] shadow-xs"
                  : "text-[#6B625A] hover:text-[#881337]"
              }`}
            >
              Full Day
            </button>
          </div>
        </div>

        {enrolledList.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-base font-semibold text-[#181512]">
              No classes scheduled yet
            </p>
            <p className="mt-1.5 text-sm font-normal text-[#6B625A]">
              Switch to Course Catalog and click Enroll Now to populate your
              weekly timetable.
            </p>
            <button
              type="button"
              onClick={() => setActiveView("catalog")}
              className="mt-5 rounded-xl bg-[#181512] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#881337] cursor-pointer print:hidden"
            >
              Browse Courses
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Zero-Scroll Day Agenda */}
            <div className="mt-4 space-y-3 md:hidden">
              {DAYS.map((day) => {
                const items = entriesByDay[day];
                if (items.length === 0) return null;
                return (
                  <div
                    key={day}
                    className="rounded-2xl border border-[#EFEAE2] bg-[#FAF7F2] p-3.5"
                  >
                    <p className="text-sm font-bold text-[#181512]">
                      {FULL_DAY_NAME[day]}
                    </p>
                    <div className="mt-2.5 space-y-2.5">
                      {items.map((item) => (
                        <div
                          key={`${day}-${item.code}`}
                          className={`rounded-xl border px-4 py-3 transition-transform duration-150 hover:scale-[1.01] ${
                            item.hasConflict
                              ? "border-red-700 bg-red-600 text-white shadow-sm"
                              : `${item.accentLight} ${item.accentDark}`
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-bold">
                              {item.code} · {item.sectionId}
                            </span>
                            <span className="font-mono text-xs font-medium text-white/95 tabular-nums">
                              {formatHour(item.startHour)} to{" "}
                              {formatHour(item.endHour)}
                            </span>
                          </div>
                          <p className="mt-1 text-base font-semibold text-white">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-white/90">
                            {item.room}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Mon to Fri Timetable */}
            <div className="mt-4 hidden md:block">
              <div className="grid grid-cols-[84px_repeat(5,minmax(0,1fr))] border-b border-[#EFEAE2] pb-2.5 text-sm font-semibold text-[#181512]">
                <div className="pl-1 text-[#8A7F75]">Time</div>
                {DAYS.map((day) => (
                  <div key={day} className="text-center">
                    {FULL_DAY_NAME[day]}
                  </div>
                ))}
              </div>

              <div className="relative grid grid-cols-[84px_repeat(5,minmax(0,1fr))]">
                <div>
                  {hoursList.map((hour) => (
                    <div
                      key={hour}
                      style={{ height: ROW_HEIGHT }}
                      className="flex items-start pr-3 pt-1.5 text-right font-mono text-xs font-normal text-[#8A7F75] tabular-nums"
                    >
                      {formatHour(hour)}
                    </div>
                  ))}
                </div>

                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="relative border-l border-[#EFEAE2]"
                    style={{ height: hoursList.length * ROW_HEIGHT }}
                  >
                    {hoursList.map((hour) => (
                      <div
                        key={hour}
                        style={{ height: ROW_HEIGHT }}
                        className="border-b border-[#F5F1EB]"
                      />
                    ))}

                    {entriesByDay[day].map((item, idx) => {
                      const clampedStart = Math.max(startHour, item.startHour);
                      const top = (clampedStart - startHour) * ROW_HEIGHT + 2;
                      const height = Math.max(
                        46,
                        (item.endHour - clampedStart) * ROW_HEIGHT - 4
                      );
                      const isHovered = hoveredCode === item.code;
                      const offsetX =
                        item.hasConflict && idx > 0
                          ? "left-3 right-1"
                          : "inset-x-1.5";

                      return (
                        <div
                          key={`${day}-${item.code}`}
                          onMouseEnter={() => setHoveredCode(item.code)}
                          onMouseLeave={() => setHoveredCode(null)}
                          style={{ top, height }}
                          className={`absolute ${offsetX} flex flex-col justify-between overflow-hidden rounded-xl border px-3 py-2 transition-all duration-150 cursor-pointer ${
                            item.hasConflict
                              ? "border-red-800 bg-red-600 text-white shadow-md ring-2 ring-white"
                              : `${item.accentLight} ${item.accentDark}`
                          } ${
                            isHovered
                              ? "ring-2 ring-[#181512] shadow-xl scale-[1.02] z-20"
                              : "hover:scale-[1.015] hover:shadow-lg z-10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-mono text-xs font-bold leading-tight text-white">
                              {item.code}
                            </p>
                            <span className="rounded bg-white/25 px-1.5 py-0.2 font-mono text-[10px] font-semibold text-white">
                              {item.sectionId}
                            </span>
                          </div>
                          <p className="truncate text-xs font-semibold leading-snug text-white">
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] font-normal text-white/95 tabular-nums">
                            {formatHour(item.startHour)} to{" "}
                            {formatHour(item.endHour)} · {item.room}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Bottom Study Load Slip & Daily Rhythm */}
      {enrolledList.length > 0 && (
        <section
          aria-label="Enrolled Courses Slip and Daily Rhythm"
          className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_270px]"
        >
          <div className="rounded-3xl border border-[#E4DDD2] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(24,21,18,0.04)]">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3.5">
              <h3 className="text-base font-bold text-[#181512]">
                Enrolled Study Load Slip
              </h3>
              <span className="font-mono text-sm font-bold text-[#881337] tabular-nums">
                {enrolledUnits} / {totalAvailableUnits} Units
              </span>
            </div>

            <ul className="mt-3 divide-y divide-[#F3EFE9]">
              {enrolledList.map((course) => {
                const sec = getSection(course.code, course.sectionId);
                return (
                  <li
                    key={course.code}
                    onMouseEnter={() => setHoveredCode(course.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-3 text-sm transition-colors hover:bg-[#FAF7F2]"
                  >
                    <div>
                      <span className="font-mono text-sm font-bold text-[#881337]">
                        {course.code}
                      </span>
                      <span className="ml-2 font-mono text-xs font-medium text-[#787067]">
                        {course.sectionId}
                      </span>
                      <p className="mt-0.5 text-base font-semibold text-[#181512]">
                        {course.title}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-semibold text-[#181512] tabular-nums">
                        {course.units} Units
                      </p>
                      {sec && (
                        <p className="text-xs font-normal text-[#6B625A]">
                          {sec.scheduleLabel}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#E4DDD2] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(24,21,18,0.04)]">
            <h3 className="text-base font-bold text-[#181512]">
              Daily Workload Balance
            </h3>
            <div className="mt-5 grid grid-cols-5 gap-2">
              {DAYS.map((day) => {
                const hrs = hoursByDay[day];
                const barPct =
                  hrs > 0
                    ? Math.max(18, Math.round((hrs / maxDayHours) * 100))
                    : 0;
                return (
                  <div
                    key={day}
                    className="flex flex-col items-center gap-1.5 rounded-xl p-1 transition-colors hover:bg-[#FAF7F2]"
                  >
                    <span className="font-mono text-xs font-medium text-[#6B625A] tabular-nums">
                      {hrs}h
                    </span>
                    <div className="flex h-24 w-full items-end rounded-lg bg-[#F5F1EB] p-1">
                      <div
                        className={`w-full rounded-md transition-all duration-300 ${
                          hrs > 0
                            ? "bg-gradient-to-t from-[#881337] to-[#D97706]"
                            : "bg-transparent"
                        }`}
                        style={{ height: `${barPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#181512]">
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
