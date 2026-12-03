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

export function LiveNavPill({
  totalAvailableUnits,
}: {
  totalAvailableUnits: number;
}) {
  const { enrolledCourses, setActiveView } = useLoadTracker();
  const enrolledList = Object.values(enrolledCourses);
  const enrolledUnits = enrolledList.reduce((sum, c) => sum + c.units, 0);
  const conflicts = detectScheduleConflicts(
    enrolledList.map((c) => ({ code: c.code, sectionId: c.sectionId }))
  );

  return (
    <button
      type="button"
      onClick={() => setActiveView("schedule")}
      className={`inline-flex h-10 items-center gap-2.5 rounded-full border px-4 font-mono text-sm font-bold transition-all duration-150 tabular-nums cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(56,189,248,0.35)] active:scale-[0.98] ${
        conflicts.length > 0
          ? "border-red-400/70 bg-red-500/20 text-red-100 hover:bg-red-500/30"
          : "border-[#38BDF8]/40 bg-[#0D1A4A]/90 text-white hover:border-[#38BDF8] hover:bg-[#142668]"
      }`}
    >
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          conflicts.length > 0
            ? "bg-red-400 shadow-[0_0_10px_#f87171]"
            : enrolledUnits > 0
              ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
              : "bg-[#38BDF8] shadow-[0_0_10px_#38bdf8]"
        }`}
        aria-hidden="true"
      />
      <span>
        {enrolledUnits} / {totalAvailableUnits} Units
      </span>
    </button>
  );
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
      aria-label="Live Study Load Telemetry"
      className="relative overflow-hidden rounded-3xl border border-[#38BDF8]/25 bg-[#0A143A]/88 p-5 sm:p-6 backdrop-blur-2xl shadow-[0_20px_60px_rgba(2,6,23,0.7)] transition-all duration-200 hover:border-[#38BDF8]/55"
    >
      {/* Circular Load Ring + Unit Summary */}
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
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r={ringRadius}
              fill="none"
              stroke={conflicts.length > 0 ? "#EF4444" : "#38BDF8"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
            <span className="font-mono text-2xl font-black leading-none text-white">
              {enrolledUnits}
            </span>
            <span className="mt-0.5 font-mono text-[11px] font-bold text-[#93C5FD]">
              of {totalAvailableUnits}u
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-widest text-[#7DD3FC]">
            Active Load
          </p>
          <p className="mt-1 text-2xl font-black tracking-tight text-white">
            {enrolledCount === 0
              ? "Standby"
              : conflicts.length > 0
                ? "Clash Alert"
                : enrolledUnits >= totalAvailableUnits
                  ? "Full Load"
                  : "In Progress"}
          </p>
          <p className="mt-0.5 font-mono text-xs font-bold text-[#BFDBFE] tabular-nums">
            {totalLecUnits}L · {totalLabUnits}LAB · {progressPercent}%
          </p>
        </div>
      </div>

      {/* 2x2 Compact Telemetry Bento */}
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:bg-[#1D4ED8]/25">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
            Weekly Hours
          </p>
          <p className="mt-1 font-mono text-xl font-black text-white tabular-nums">
            {weeklyHours} hrs
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:bg-[#1D4ED8]/25">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
            Courses
          </p>
          <p className="mt-1 font-mono text-xl font-black text-white tabular-nums">
            {enrolledCount} / {totalCourses}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:bg-[#1D4ED8]/25">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
            Free Days
          </p>
          <p className="mt-1 truncate text-sm font-extrabold text-white">
            {enrolledCount === 0
              ? "Mon to Fri"
              : freeDays.length > 0
                ? freeDays.slice(0, 2).join(", ")
                : "None"}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:bg-[#1D4ED8]/25">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#93C5FD]">
            Assessment
          </p>
          <p className="mt-1 font-mono text-sm font-extrabold text-white tabular-nums">
            ₱{estimatedFee.toLocaleString("en-PH")}
          </p>
        </div>
      </div>

      {/* Conflict Smart Fix Card */}
      {conflicts.length > 0 && (
        <div className="mt-4 rounded-2xl border border-red-400/50 bg-red-600/25 p-3.5 text-xs text-red-100">
          <p className="font-extrabold text-white">
            Clash: {conflicts.map((c) => c.pairLabel).join(", ")}
          </p>
          {autoFix && (
            <button
              type="button"
              onClick={() =>
                selectCourseSection(autoFix.code, autoFix.targetSectionId)
              }
              className="mt-2.5 w-full rounded-xl bg-red-500 px-3 py-2 text-xs font-extrabold text-white shadow-md transition-all hover:bg-red-400 active:scale-[0.98] cursor-pointer"
            >
              Smart Fix: Switch {autoFix.code} to {autoFix.targetSectionId}
            </button>
          )}
        </div>
      )}

      {/* Action Controls */}
      <div className="mt-5 space-y-2.5 print:hidden">
        <button
          type="button"
          onClick={handleDownloadSlip}
          disabled={enrolledCount === 0}
          className="flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-4 py-2.5 text-base font-extrabold text-white shadow-[0_8px_24px_rgba(14,165,233,0.35)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_12px_30px_rgba(56,189,248,0.5)] active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:shadow-none cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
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
            className="min-h-11 rounded-xl border border-[#38BDF8]/35 bg-white/[0.06] px-3 py-2 text-sm font-bold text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8] hover:bg-[#38BDF8]/20 active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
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
            className="min-h-11 rounded-xl border border-[#38BDF8]/35 bg-white/[0.06] px-3 py-2 text-sm font-bold text-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#38BDF8] hover:bg-[#38BDF8]/20 active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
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
    <div className="mt-7 flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between print:hidden">
      {/* Primary View Switcher */}
      <div
        role="tablist"
        aria-label="Workspace view"
        className="inline-flex rounded-2xl border border-[#38BDF8]/25 bg-[#0A143A]/85 p-1.5 backdrop-blur-xl shadow-lg"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === "catalog"}
          onClick={() => setActiveView("catalog")}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm sm:text-base font-extrabold transition-all duration-150 cursor-pointer ${
            activeView === "catalog"
              ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_4px_16px_rgba(14,165,233,0.45)]"
              : "text-[#BFDBFE] hover:bg-white/10 hover:text-white"
          }`}
        >
          <span>Course Catalog</span>
          <span className="font-mono text-xs opacity-90">{totalCourses}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === "schedule"}
          onClick={() => setActiveView("schedule")}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm sm:text-base font-extrabold transition-all duration-150 cursor-pointer ${
            activeView === "schedule"
              ? "bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white shadow-[0_4px_16px_rgba(14,165,233,0.45)]"
              : "text-[#BFDBFE] hover:bg-white/10 hover:text-white"
          }`}
        >
          <span>Weekly Timetable</span>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-xs font-extrabold tabular-nums ${
              activeView === "schedule"
                ? "bg-white/25 text-white"
                : enrolledCount > 0
                  ? "bg-[#38BDF8]/25 text-[#7DD3FC]"
                  : "bg-white/10 text-[#93C5FD]"
            }`}
          >
            {enrolledCount}
          </span>
        </button>
      </div>

      {/* Inline Search, Filter & Sort */}
      {activeView === "catalog" && (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative sm:w-64">
            <label htmlFor="course-search" className="sr-only">
              Search courses
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93C5FD]"
            >
              <circle cx="9" cy="9" r="6" />
              <path d="m13.5 13.5 3.5 3.5" strokeLinecap="round" />
            </svg>
            <input
              id="course-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code, title, room..."
              className="w-full rounded-xl border border-[#38BDF8]/25 bg-[#0A143A]/85 py-2.5 pl-10 pr-14 text-sm font-semibold text-white placeholder:text-[#93C5FD]/65 backdrop-blur-xl transition-all hover:border-[#38BDF8]/65 focus:border-[#38BDF8] focus:bg-[#0D1A4A] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/30"
            />
            {searchQuery.trim() !== "" && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-[#93C5FD] hover:bg-white/10 hover:text-white cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter by enrollment status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="flex-1 sm:flex-none rounded-xl border border-[#38BDF8]/25 bg-[#0A143A] px-3.5 py-2.5 text-sm font-bold text-white transition-all hover:border-[#38BDF8]/70 hover:bg-[#11205A] focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/30 cursor-pointer"
            >
              <option value="all">Show: All ({totalCourses})</option>
              <option value="enrolled">Show: Enrolled ({enrolledCount})</option>
              <option value="available">
                Show: Available ({totalCourses - enrolledCount})
              </option>
            </select>

            <select
              aria-label="Sort courses"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-none rounded-xl border border-[#38BDF8]/25 bg-[#0A143A] px-3.5 py-2.5 text-sm font-bold text-white transition-all hover:border-[#38BDF8]/70 hover:bg-[#11205A] focus:border-[#38BDF8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/30 cursor-pointer"
            >
              <option value="default">Sort: Default</option>
              <option value="units-desc">Sort: Highest Units</option>
              <option value="units-asc">Sort: Lowest Units</option>
              <option value="code-asc">Sort: Alphabetical</option>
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
      className={activeView === "catalog" ? "mt-6 print:hidden" : "hidden"}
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
    <div className="col-span-full flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#38BDF8]/35 bg-[#0A143A]/80 px-6 py-14 text-center backdrop-blur-xl">
      <p className="text-lg font-extrabold text-white">
        No courses match your current filter
      </p>
      <p className="mt-1.5 max-w-sm text-sm font-medium text-[#BFDBFE]">
        Reset your search or status filter to view all four CIT University CPE
        courses.
      </p>
      <button
        type="button"
        onClick={() => {
          setSearchQuery("");
          setStatusFilter("all");
        }}
        className="mt-4 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-[#38BDF8] hover:text-[#060B22] cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );
}

const COMPACT_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
const FULL_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const ROW_HEIGHT = 60;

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
          ? "mt-6 space-y-6"
          : "hidden print:block print:mt-6 print:space-y-6"
      }
    >
      {/* Full-Width Solid Midnight Weekly Timetable */}
      <section
        aria-label="Weekly Class Schedule"
        className="rounded-3xl border border-[#38BDF8]/30 bg-[#0A1336] p-5 sm:p-7 shadow-[0_20px_60px_rgba(2,6,23,0.7)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
          <h2 className="text-2xl font-black tracking-tight text-white">
            Weekly Class Timetable
          </h2>

          <div
            role="group"
            aria-label="Timetable range"
            className="hidden md:inline-flex rounded-xl bg-white/8 p-1 print:hidden"
          >
            <button
              type="button"
              onClick={() => setRangeMode("compact")}
              className={`rounded-lg px-4 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                rangeMode === "compact"
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-[#BFDBFE] hover:text-white"
              }`}
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setRangeMode("full")}
              className={`rounded-lg px-4 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                rangeMode === "full"
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-[#BFDBFE] hover:text-white"
              }`}
            >
              Full Day
            </button>
          </div>
        </div>

        {enrolledList.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-lg font-extrabold text-white">
              No classes scheduled yet
            </p>
            <p className="mt-1.5 text-sm font-medium text-[#BFDBFE]">
              Switch to Course Catalog and click Enroll Now to populate your
              weekly timetable.
            </p>
            <button
              type="button"
              onClick={() => setActiveView("catalog")}
              className="mt-5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-5 py-2.5 text-sm font-extrabold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:brightness-110 cursor-pointer print:hidden"
            >
              Explore Course Catalog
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
                    className="rounded-2xl border border-white/10 bg-[#0E1B4C] p-3.5"
                  >
                    <p className="text-sm font-extrabold text-[#7DD3FC]">
                      {FULL_DAY_NAME[day]}
                    </p>
                    <div className="mt-2.5 space-y-2.5">
                      {items.map((item) => (
                        <div
                          key={`${day}-${item.code}`}
                          className={`rounded-xl border px-4 py-3 transition-transform duration-150 hover:scale-[1.01] ${
                            item.hasConflict
                              ? "border-red-300 bg-red-600 text-white shadow-md"
                              : `${item.accentLight} ${item.accentDark}`
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-extrabold">
                              {item.code} · {item.sectionId}
                            </span>
                            <span className="font-mono text-xs font-bold text-white/95 tabular-nums">
                              {formatHour(item.startHour)} to{" "}
                              {formatHour(item.endHour)}
                            </span>
                          </div>
                          <p className="mt-1 text-base font-extrabold text-white">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-white/90">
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
              <div className="grid grid-cols-[88px_repeat(5,minmax(0,1fr))] border-b border-white/15 pb-3 text-sm font-extrabold text-[#93C5FD]">
                <div className="pl-1 text-[#60A5FA]">Time</div>
                {DAYS.map((day) => (
                  <div key={day} className="text-center">
                    {FULL_DAY_NAME[day]}
                  </div>
                ))}
              </div>

              <div className="relative grid grid-cols-[88px_repeat(5,minmax(0,1fr))]">
                <div>
                  {hoursList.map((hour) => (
                    <div
                      key={hour}
                      style={{ height: ROW_HEIGHT }}
                      className="flex items-start pr-3 pt-1.5 text-right font-mono text-xs font-bold text-[#93C5FD]/80 tabular-nums"
                    >
                      {formatHour(hour)}
                    </div>
                  ))}
                </div>

                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="relative border-l border-white/12"
                    style={{ height: hoursList.length * ROW_HEIGHT }}
                  >
                    {hoursList.map((hour) => (
                      <div
                        key={hour}
                        style={{ height: ROW_HEIGHT }}
                        className="border-b border-white/8"
                      />
                    ))}

                    {entriesByDay[day].map((item, idx) => {
                      const clampedStart = Math.max(startHour, item.startHour);
                      const top = (clampedStart - startHour) * ROW_HEIGHT + 2;
                      const height = Math.max(
                        48,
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
                              ? "border-red-200 bg-red-600 text-white shadow-lg ring-2 ring-white"
                              : `${item.accentLight} ${item.accentDark}`
                          } ${
                            isHovered
                              ? "ring-2 ring-white shadow-2xl scale-[1.03] z-20"
                              : "hover:scale-[1.02] hover:ring-2 hover:ring-white/80 z-10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-mono text-xs font-black leading-tight text-white">
                              {item.code}
                            </p>
                            <span className="rounded bg-white/25 px-1.5 py-0.2 font-mono text-[10px] font-extrabold text-white">
                              {item.sectionId}
                            </span>
                          </div>
                          <p className="truncate text-sm font-extrabold leading-snug text-white">
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] font-semibold text-white/95 tabular-nums">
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
          className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]"
        >
          <div className="rounded-3xl border border-[#38BDF8]/25 bg-[#0A1336] p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/12 pb-3.5">
              <h3 className="text-lg font-extrabold text-white">
                Enrolled Study Load Slip
              </h3>
              <span className="font-mono text-sm font-black text-[#38BDF8] tabular-nums">
                {enrolledUnits} / {totalAvailableUnits} Units
              </span>
            </div>

            <ul className="mt-3 divide-y divide-white/10">
              {enrolledList.map((course) => {
                const sec = getSection(course.code, course.sectionId);
                return (
                  <li
                    key={course.code}
                    onMouseEnter={() => setHoveredCode(course.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-3 text-sm transition-colors hover:bg-[#1D4ED8]/25"
                  >
                    <div>
                      <span className="font-mono text-sm font-black text-[#38BDF8]">
                        {course.code}
                      </span>
                      <span className="ml-2 font-mono text-xs font-bold text-[#93C5FD]">
                        {course.sectionId}
                      </span>
                      <p className="mt-0.5 text-base font-extrabold text-white">
                        {course.title}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-black text-white tabular-nums">
                        {course.units} Units
                      </p>
                      {sec && (
                        <p className="text-xs font-semibold text-[#BFDBFE]">
                          {sec.scheduleLabel}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#38BDF8]/25 bg-[#0A1336] p-5 sm:p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-white">
              Daily Workload Balance
            </h3>
            <div className="mt-5 grid grid-cols-5 gap-2.5">
              {DAYS.map((day) => {
                const hrs = hoursByDay[day];
                const barPct =
                  hrs > 0
                    ? Math.max(18, Math.round((hrs / maxDayHours) * 100))
                    : 0;
                return (
                  <div
                    key={day}
                    className="flex flex-col items-center gap-1.5 rounded-xl p-1 transition-colors hover:bg-white/8"
                  >
                    <span className="font-mono text-xs font-bold text-[#93C5FD] tabular-nums">
                      {hrs}h
                    </span>
                    <div className="flex h-24 w-full items-end rounded-lg bg-white/10 p-1">
                      <div
                        className={`w-full rounded-md transition-all duration-300 ${
                          hrs > 0
                            ? "bg-gradient-to-t from-[#2563EB] to-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.55)]"
                            : "bg-transparent"
                        }`}
                        style={{ height: `${barPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-extrabold text-white">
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
