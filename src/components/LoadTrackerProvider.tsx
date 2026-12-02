"use client";

import { createContext, useCallback, useContext, useState } from "react";
import {
  COURSE_META,
  DAYS,
  FULL_DAY_NAME,
  buildICSFile,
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
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 font-mono text-xs sm:text-sm font-bold transition-all duration-150 tabular-nums cursor-pointer hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] ${
        conflicts.length > 0
          ? "border-rose-400 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-500/50 dark:bg-rose-500/20 dark:text-rose-100"
          : "border-[#E4DDD2] bg-white/90 text-[#181512] hover:border-[#881337] hover:text-[#881337] hover:ring-2 hover:ring-[#881337]/15 dark:border-white/15 dark:bg-white/8 dark:text-stone-100 dark:hover:border-[#FB7185]"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          conflicts.length > 0
            ? "bg-rose-600"
            : enrolledUnits > 0
              ? "bg-emerald-600 dark:bg-emerald-400"
              : "bg-stone-400"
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
  const {
    enrolledCourses,
    activeView,
    setActiveView,
    selectCourseSection,
  } = useLoadTracker();
  const [copied, setCopied] = useState(false);
  const [downloadedSlip, setDownloadedSlip] = useState(false);
  const [exportedICS, setExportedICS] = useState(false);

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
    setExportedICS(true);
    setTimeout(() => setExportedICS(false), 2200);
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

  return (
    <section
      aria-label="Live Study Load Summary"
      className="relative overflow-hidden rounded-3xl border border-[#DFD6C9] bg-white/90 backdrop-blur-xl shadow-[0_14px_42px_rgba(24,21,18,0.07)] transition-all duration-200 hover:border-[#881337]/30 hover:shadow-[0_18px_48px_rgba(136,19,55,0.09)] dark:border-white/15 dark:bg-stone-900/85"
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Horizontal KPI Tiles with Hover Highlight */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div className="rounded-2xl border border-transparent px-3 py-2 transition-all duration-150 hover:border-[#881337]/25 hover:bg-[#881337]/[0.05] dark:hover:border-[#FB7185]/30 dark:hover:bg-white/[0.05]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B625A] dark:text-stone-400">
              Enrolled Load
            </p>
            <p className="mt-1 flex items-baseline gap-1 font-mono text-2xl sm:text-3xl font-extrabold text-[#181512] dark:text-white tabular-nums">
              <span>{enrolledUnits}</span>
              <span className="text-sm font-semibold text-[#787067] dark:text-stone-400">
                / {totalAvailableUnits}u
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-transparent px-3 py-2 transition-all duration-150 hover:border-[#881337]/25 hover:bg-[#881337]/[0.05] dark:hover:border-[#FB7185]/30 dark:hover:bg-white/[0.05]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B625A] dark:text-stone-400">
              Weekly Hours
            </p>
            <p className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold text-[#181512] dark:text-white tabular-nums">
              {weeklyHours}
              <span className="ml-1 text-sm font-semibold text-[#787067] dark:text-stone-400">
                hrs
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-transparent px-3 py-2 transition-all duration-150 hover:border-[#881337]/25 hover:bg-[#881337]/[0.05] dark:hover:border-[#FB7185]/30 dark:hover:bg-white/[0.05]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B625A] dark:text-stone-400">
              Schedule
            </p>
            <p className="mt-2 text-base font-extrabold text-[#181512] dark:text-stone-100">
              {enrolledCount === 0
                ? "Ready"
                : conflicts.length > 0
                  ? "Conflict"
                  : freeDays.length > 0
                    ? `${freeDays.slice(0, 2).join(", ")} free`
                    : "All days"}
            </p>
          </div>

          <div className="rounded-2xl border border-transparent px-3 py-2 transition-all duration-150 hover:border-[#881337]/25 hover:bg-[#881337]/[0.05] dark:hover:border-[#FB7185]/30 dark:hover:bg-white/[0.05]">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B625A] dark:text-stone-400">
              Est. Assessment
            </p>
            <p className="mt-2 font-mono text-base font-extrabold text-[#181512] dark:text-stone-100 tabular-nums">
              ₱{estimatedFee.toLocaleString("en-PH")}
            </p>
          </div>
        </div>

        {/* Action Controls with Tactile Hover Highlights */}
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleDownloadSlip}
            disabled={enrolledCount === 0}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#881337] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#6E0E2B] hover:shadow-[0_8px_20px_rgba(136,19,55,0.28)] active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-[#E4DDD2] disabled:text-[#8A7F75] disabled:shadow-none dark:bg-[#E11D48] dark:hover:bg-[#BE123C] dark:disabled:bg-white/10 dark:disabled:text-stone-500 cursor-pointer"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-4 w-4"
            >
              <path
                d="M10 3.5v9m0 0-3-3m3 3 3-3M4 14.5v1a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5v-1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{downloadedSlip ? "Downloaded Slip" : "Download Slip"}</span>
          </button>

          <button
            type="button"
            onClick={handleExportICS}
            disabled={enrolledCount === 0}
            title="Import into Google Calendar, Apple Calendar, or Outlook"
            className="min-h-11 rounded-xl border border-[#DDD5C9] bg-white px-3.5 py-2 text-sm font-bold text-[#181512] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337] hover:bg-[#881337]/[0.05] hover:text-[#881337] hover:shadow-sm active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/15 dark:bg-white/5 dark:text-stone-100 dark:hover:border-[#FB7185] dark:hover:text-[#FFE4E6] cursor-pointer"
          >
            {exportedICS ? "Saved .ics" : "Calendar (.ics)"}
          </button>

          <button
            type="button"
            onClick={handleCopySlip}
            disabled={enrolledCount === 0}
            className="min-h-11 rounded-xl border border-[#DDD5C9] bg-white px-3.5 py-2 text-sm font-bold text-[#181512] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337] hover:bg-[#881337]/[0.05] hover:text-[#881337] hover:shadow-sm active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/15 dark:bg-white/5 dark:text-stone-100 dark:hover:border-[#FB7185] dark:hover:text-[#FFE4E6] cursor-pointer"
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
            className="min-h-11 rounded-xl border border-[#DDD5C9] bg-white px-3.5 py-2 text-sm font-bold text-[#181512] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#881337] hover:bg-[#881337]/[0.05] hover:text-[#881337] hover:shadow-sm active:scale-[0.98] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/15 dark:bg-white/5 dark:text-stone-100 dark:hover:border-[#FB7185] dark:hover:text-[#FFE4E6] cursor-pointer"
          >
            Print
          </button>
        </div>
      </div>

      {/* Inline Conflict Smart Fix Banner */}
      {conflicts.length > 0 && (
        <div className="flex flex-col gap-2.5 border-t border-rose-200 bg-rose-50/95 px-5 py-3.5 text-sm text-rose-950 sm:flex-row sm:items-center sm:justify-between dark:border-rose-500/35 dark:bg-rose-500/20 dark:text-rose-100">
          <p className="font-bold">
            Schedule overlap detected:{" "}
            {conflicts.map((c) => c.pairLabel).join(", ")}
          </p>
          {autoFix && (
            <button
              type="button"
              onClick={() =>
                selectCourseSection(autoFix.code, autoFix.targetSectionId)
              }
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-rose-700 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition-all hover:-translate-y-0.5 hover:bg-rose-800 hover:shadow-md active:scale-[0.98] dark:bg-rose-500 dark:hover:bg-rose-400 cursor-pointer"
            >
              Smart Fix: Switch {autoFix.code} to {autoFix.targetSectionId}
            </button>
          )}
        </div>
      )}

      {/* Bottom Progress Bar */}
      <div className="h-1.5 w-full bg-[#EFEAE2] dark:bg-white/8">
        <div
          className={`h-full transition-all duration-300 ease-out ${
            conflicts.length > 0
              ? "bg-rose-600 dark:bg-rose-400"
              : "bg-gradient-to-r from-[#881337] to-[#D97706] dark:from-[#FB7185] dark:to-[#FBBF24]"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </section>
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
    <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between print:hidden">
      {/* Primary View Switcher */}
      <div
        role="tablist"
        aria-label="Workspace view"
        className="inline-flex rounded-2xl border border-[#DFD6C9] bg-white/90 p-1.5 backdrop-blur-md shadow-xs dark:border-white/12 dark:bg-stone-900/85"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === "catalog"}
          onClick={() => setActiveView("catalog")}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-150 cursor-pointer ${
            activeView === "catalog"
              ? "bg-[#181512] text-white shadow-sm dark:bg-stone-100 dark:text-stone-950"
              : "text-[#575049] hover:bg-[#881337]/[0.07] hover:text-[#881337] dark:text-stone-300 dark:hover:bg-white/8 dark:hover:text-white"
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
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-150 cursor-pointer ${
            activeView === "schedule"
              ? "bg-[#181512] text-white shadow-sm dark:bg-stone-100 dark:text-stone-950"
              : "text-[#575049] hover:bg-[#881337]/[0.07] hover:text-[#881337] dark:text-stone-300 dark:hover:bg-white/8 dark:hover:text-white"
          }`}
        >
          <span>Timetable &amp; Slip</span>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
              activeView === "schedule"
                ? "bg-white/20 text-white dark:bg-stone-900/20 dark:text-stone-950"
                : enrolledCount > 0
                  ? "bg-[#881337]/15 text-[#881337] dark:bg-[#FB7185]/20 dark:text-[#FFE4E6]"
                  : "bg-[#EFEAE2] text-[#787067] dark:bg-white/10 dark:text-stone-400"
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
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787067] dark:text-stone-400"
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
              className="w-full rounded-xl border border-[#DFD6C9] bg-white/90 py-2.5 pl-10 pr-14 text-sm font-medium text-[#181512] placeholder:text-[#8A7F75] backdrop-blur-md transition-all hover:border-[#881337]/50 focus:border-[#881337] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#881337]/15 dark:border-white/15 dark:bg-stone-900/85 dark:text-stone-100 dark:placeholder:text-stone-500 dark:hover:border-[#FB7185]/50"
            />
            {searchQuery.trim() !== "" && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-[#6B625A] hover:bg-[#EFEAE2] hover:text-[#181512] dark:text-stone-300 dark:hover:bg-white/10 cursor-pointer"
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
              className="flex-1 sm:flex-none rounded-xl border border-[#DFD6C9] bg-white/90 px-3.5 py-2.5 text-sm font-bold text-[#181512] backdrop-blur-md transition-all hover:border-[#881337]/50 hover:bg-white focus:border-[#881337] focus:outline-none focus:ring-2 focus:ring-[#881337]/15 dark:border-white/15 dark:bg-stone-900/85 dark:text-stone-100 dark:hover:border-[#FB7185]/50 cursor-pointer"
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
              className="flex-1 sm:flex-none rounded-xl border border-[#DFD6C9] bg-white/90 px-3.5 py-2.5 text-sm font-bold text-[#181512] backdrop-blur-md transition-all hover:border-[#881337]/50 hover:bg-white focus:border-[#881337] focus:outline-none focus:ring-2 focus:ring-[#881337]/15 dark:border-white/15 dark:bg-stone-900/85 dark:text-stone-100 dark:hover:border-[#FB7185]/50 cursor-pointer"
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
    <div className="col-span-full flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D8CFC3] bg-white/85 px-6 py-14 text-center backdrop-blur-md dark:border-white/15 dark:bg-stone-900/70">
      <p className="text-base font-bold text-[#181512] dark:text-stone-100">
        No courses match your current filter
      </p>
      <p className="mt-1.5 max-w-sm text-sm text-[#6B625A] dark:text-stone-400">
        Reset your search or status filter to view all four CIT University CPE
        courses.
      </p>
      <button
        type="button"
        onClick={() => {
          setSearchQuery("");
          setStatusFilter("all");
        }}
        className="mt-4 rounded-xl border border-[#D8CFC3] bg-white px-5 py-2.5 text-sm font-bold text-[#181512] transition-all hover:-translate-y-0.5 hover:border-[#881337] hover:text-[#881337] hover:shadow-sm dark:border-white/15 dark:bg-stone-800 dark:text-stone-100 cursor-pointer"
      >
        Reset filters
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
          ? "mt-6 space-y-6"
          : "hidden print:block print:mt-6 print:space-y-6"
      }
    >
      {/* Full-Width Solid Weekly Timetable */}
      <section
        aria-label="Weekly Class Schedule"
        className="rounded-3xl border border-[#DDD5C9] bg-white p-5 sm:p-6 shadow-[0_14px_42px_rgba(24,21,18,0.07)] dark:border-white/15 dark:bg-stone-900"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] pb-4 dark:border-white/10">
          <h2 className="text-xl font-extrabold tracking-tight text-[#181512] dark:text-white">
            Weekly Class Timetable
          </h2>

          <div
            role="group"
            aria-label="Timetable range"
            className="hidden md:inline-flex rounded-xl bg-[#F5F1EB] p-1 dark:bg-white/5 print:hidden"
          >
            <button
              type="button"
              onClick={() => setRangeMode("compact")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                rangeMode === "compact"
                  ? "bg-white text-[#181512] shadow-xs dark:bg-stone-800 dark:text-white"
                  : "text-[#6B625A] hover:text-[#881337] dark:text-stone-400 dark:hover:text-white"
              }`}
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setRangeMode("full")}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                rangeMode === "full"
                  ? "bg-white text-[#181512] shadow-xs dark:bg-stone-800 dark:text-white"
                  : "text-[#6B625A] hover:text-[#881337] dark:text-stone-400 dark:hover:text-white"
              }`}
            >
              Full Day
            </button>
          </div>
        </div>

        {enrolledList.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-base font-bold text-[#181512] dark:text-stone-100">
              Your weekly timetable is empty
            </p>
            <p className="mt-1.5 text-sm text-[#6B625A] dark:text-stone-400">
              Return to the Course Catalog and enroll in subjects to plot them
              here automatically.
            </p>
            <button
              type="button"
              onClick={() => setActiveView("catalog")}
              className="mt-4 rounded-xl bg-[#181512] px-5 py-2.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#881337] hover:shadow-md dark:bg-stone-100 dark:text-stone-950 cursor-pointer print:hidden"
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
                    className="rounded-2xl bg-[#F5F1EB] p-3.5 dark:bg-white/[0.04]"
                  >
                    <p className="text-sm font-extrabold text-[#181512] dark:text-stone-200">
                      {FULL_DAY_NAME[day]}
                    </p>
                    <div className="mt-2.5 space-y-2.5">
                      {items.map((item) => (
                        <div
                          key={`${day}-${item.code}`}
                          className={`rounded-xl border px-4 py-3 transition-transform duration-150 hover:scale-[1.01] ${
                            item.hasConflict
                              ? "border-red-800 bg-red-600 text-white shadow-sm dark:border-red-400 dark:bg-red-600 dark:text-white"
                              : `${item.accentLight} ${item.accentDark}`
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-sm font-extrabold">
                              {item.code} · {item.sectionId}
                            </span>
                            <span className="font-mono text-xs font-semibold text-white/95 tabular-nums">
                              {formatHour(item.startHour)} to{" "}
                              {formatHour(item.endHour)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-bold text-white">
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
              <div className="grid grid-cols-[84px_repeat(5,minmax(0,1fr))] border-b border-[#EFEAE2] pb-2.5 text-sm font-bold text-[#181512] dark:border-white/10 dark:text-stone-200">
                <div className="pl-1 text-[#787067] dark:text-stone-400">
                  Time
                </div>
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
                      className="flex items-start pr-3 pt-1.5 text-right font-mono text-xs font-semibold text-[#787067] dark:text-stone-400 tabular-nums"
                    >
                      {formatHour(hour)}
                    </div>
                  ))}
                </div>

                {DAYS.map((day) => (
                  <div
                    key={day}
                    className="relative border-l border-[#EFEAE2] dark:border-white/10"
                    style={{ height: hoursList.length * ROW_HEIGHT }}
                  >
                    {hoursList.map((hour) => (
                      <div
                        key={hour}
                        style={{ height: ROW_HEIGHT }}
                        className="border-b border-[#F3EFE9] dark:border-white/[0.06]"
                      />
                    ))}

                    {entriesByDay[day].map((item, idx) => {
                      const clampedStart = Math.max(startHour, item.startHour);
                      const top = (clampedStart - startHour) * ROW_HEIGHT + 2;
                      const height = Math.max(
                        44,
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
                              ? "border-red-800 bg-red-600 text-white shadow-md ring-2 ring-white dark:ring-stone-900"
                              : `${item.accentLight} ${item.accentDark}`
                          } ${
                            isHovered
                              ? "ring-2 ring-[#181512] dark:ring-white shadow-xl scale-[1.025] z-20"
                              : "hover:scale-[1.02] hover:shadow-lg z-10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="font-mono text-xs font-extrabold leading-tight text-white">
                              {item.code}
                            </p>
                            <span className="rounded bg-white/25 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white">
                              {item.sectionId}
                            </span>
                          </div>
                          <p className="truncate text-xs font-bold leading-snug text-white">
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] font-medium text-white/95 tabular-nums">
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
          className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_290px]"
        >
          <div className="rounded-3xl border border-[#DDD5C9] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(24,21,18,0.05)] dark:border-white/15 dark:bg-stone-900">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3.5 dark:border-white/10">
              <h3 className="text-base font-extrabold text-[#181512] dark:text-white">
                Enrolled Study Load Slip
              </h3>
              <span className="font-mono text-sm font-extrabold text-[#881337] dark:text-[#FB7185] tabular-nums">
                {enrolledUnits} / {totalAvailableUnits} Units
              </span>
            </div>

            <ul className="mt-3 divide-y divide-[#EFEAE2] dark:divide-white/8">
              {enrolledList.map((course) => {
                const sec = getSection(course.code, course.sectionId);
                return (
                  <li
                    key={course.code}
                    onMouseEnter={() => setHoveredCode(course.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-3 text-sm transition-colors hover:bg-[#881337]/[0.05] dark:hover:bg-white/[0.05]"
                  >
                    <div>
                      <span className="font-mono font-extrabold text-[#881337] dark:text-[#FB7185]">
                        {course.code}
                      </span>
                      <span className="ml-2 font-mono text-xs font-bold text-[#787067]">
                        {course.sectionId}
                      </span>
                      <p className="mt-0.5 font-bold text-[#181512] dark:text-stone-100">
                        {course.title}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-extrabold text-[#181512] dark:text-stone-100 tabular-nums">
                        {course.units} Units
                      </p>
                      {sec && (
                        <p className="text-xs font-medium text-[#6B625A] dark:text-stone-400">
                          {sec.scheduleLabel}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#DDD5C9] bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(24,21,18,0.05)] dark:border-white/15 dark:bg-stone-900">
            <h3 className="text-base font-extrabold text-[#181512] dark:text-white">
              Daily Workload Rhythm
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
                    className="flex flex-col items-center gap-1.5 rounded-xl p-1 transition-colors hover:bg-[#881337]/[0.06] dark:hover:bg-white/[0.05]"
                  >
                    <span className="font-mono text-xs font-bold text-[#575049] dark:text-stone-300 tabular-nums">
                      {hrs}h
                    </span>
                    <div className="flex h-24 w-full items-end rounded-lg bg-[#F5F1EB] p-1 dark:bg-white/8">
                      <div
                        className={`w-full rounded-md transition-all duration-300 ${
                          hrs > 0
                            ? "bg-gradient-to-t from-[#881337] to-[#D97706] dark:from-[#E11D48] dark:to-[#FBBF24]"
                            : "bg-transparent"
                        }`}
                        style={{ height: `${barPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#575049] dark:text-stone-400">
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
