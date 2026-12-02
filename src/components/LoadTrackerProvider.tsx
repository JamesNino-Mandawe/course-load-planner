"use client";

import { createContext, useCallback, useContext, useState } from "react";
import {
  COURSE_META,
  DAYS,
  FULL_DAY_NAME,
  detectScheduleConflicts,
  formatHour,
  type DayOfWeek,
} from "@/data/courseMeta";

export interface EnrolledCourseEntry {
  code: string;
  title: string;
  units: number;
}

export type StatusFilter = "all" | "enrolled" | "available";

interface CourseSummaryItem {
  id: string;
  code: string;
  title: string;
  units: number;
}

interface LoadTrackerContextValue {
  enrolledCourses: Record<string, EnrolledCourseEntry>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (filter: StatusFilter) => void;
  updateCourseEnrollment: (
    code: string,
    title: string,
    units: number,
    enrolled: boolean
  ) => void;
}

const LoadTrackerContext = createContext<LoadTrackerContextValue | null>(null);

export function LoadTrackerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [enrolledCourses, setEnrolledCourses] = useState<
    Record<string, EnrolledCourseEntry>
  >({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const updateCourseEnrollment = useCallback(
    (code: string, title: string, units: number, enrolled: boolean) => {
      setEnrolledCourses((prev) => {
        const next = { ...prev };
        if (enrolled) {
          next[code] = { code, title, units };
        } else {
          delete next[code];
        }
        return next;
      });
    },
    []
  );

  return (
    <LoadTrackerContext.Provider
      value={{
        enrolledCourses,
        searchQuery,
        setSearchQuery,
        statusFilter,
        setStatusFilter,
        updateCourseEnrollment,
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

export function FilterToolbar({
  totalCourses,
}: {
  totalCourses: number;
}) {
  const {
    enrolledCourses,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
  } = useLoadTracker();

  const enrolledCount = Object.keys(enrolledCourses).length;
  const availableCount = totalCourses - enrolledCount;

  const tabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: totalCourses },
    { key: "enrolled", label: "Enrolled", count: enrolledCount },
    { key: "available", label: "Available", count: availableCount },
  ];

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#E6DFD5] bg-white p-3.5 shadow-[0_1px_2px_rgba(28,25,23,0.04)] sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1">
        <label htmlFor="course-search" className="sr-only">
          Search courses by code, title, room, or instructor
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
          placeholder="Filter by code, title, room, or instructor..."
          className="w-full rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] py-2 pl-9 pr-16 text-sm text-[#1C1917] placeholder:text-[#8A7F75] transition-colors focus:border-[#7C1D2A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C1D2A]/15"
        />
        {searchQuery.trim() !== "" && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-[#6B625A] transition-colors hover:bg-[#EFEAE2] hover:text-[#1C1917] cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Filter courses by enrollment status"
        className="grid grid-cols-3 rounded-xl bg-[#F3EFE9] p-1 sm:flex sm:shrink-0"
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
                  ? "bg-white text-[#1C1917] shadow-[0_1px_2px_rgba(28,25,23,0.08)]"
                  : "text-[#6B625A] hover:text-[#1C1917]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.2 text-[11px] ${
                  active
                    ? "bg-[#7C1D2A]/10 text-[#7C1D2A]"
                    : "bg-[#E6DFD5]/80 text-[#6B625A]"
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
    return (
      course.code.toLowerCase().includes(q) ||
      course.title.toLowerCase().includes(q) ||
      (meta?.room.toLowerCase().includes(q) ?? false) ||
      (meta?.instructor.toLowerCase().includes(q) ?? false)
    );
  }).length;

  if (visibleCount > 0) return null;

  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8CFC3] bg-white/70 px-6 py-12 text-center">
      <p className="text-sm font-semibold text-[#1C1917]">
        No courses match your current view
      </p>
      <p className="mt-1 max-w-sm text-xs text-[#6B625A]">
        {statusFilter === "enrolled"
          ? "You have not enrolled in any courses yet. Switch back to All courses and click Enroll Now."
          : "Try clearing your search term or switching the status filter."}
      </p>
      <button
        type="button"
        onClick={() => {
          setSearchQuery("");
          setStatusFilter("all");
        }}
        className="mt-4 rounded-xl border border-[#D8CFC3] bg-white px-4 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#7C1D2A] hover:text-[#7C1D2A] cursor-pointer"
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
  const { enrolledCourses } = useLoadTracker();
  const [copied, setCopied] = useState(false);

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
  const weeklyHours = enrolledList.reduce((sum, c) => {
    const slots = COURSE_META[c.code]?.slots ?? [];
    const courseHrs = slots.reduce(
      (s, slot) => s + (slot.endHour - slot.startHour),
      0
    );
    return sum + courseHrs;
  }, 0);

  const progressPercent =
    totalAvailableUnits > 0
      ? Math.round((enrolledUnits / totalAvailableUnits) * 100)
      : 0;

  const conflicts = detectScheduleConflicts(enrolledList.map((c) => c.code));

  let statusLabel = "Empty Slip";
  let statusClass = "border-[#E6DFD5] bg-[#FAF8F5] text-[#6B625A]";

  if (enrolledUnits > 0 && enrolledUnits < 6) {
    statusLabel = "Light Load";
    statusClass = "border-amber-300/80 bg-amber-50 text-amber-900";
  } else if (enrolledUnits >= 6 && enrolledUnits < totalAvailableUnits) {
    statusLabel = "Active Load";
    statusClass = "border-[#7C1D2A]/25 bg-[#7C1D2A]/8 text-[#7C1D2A]";
  } else if (enrolledUnits >= totalAvailableUnits && totalAvailableUnits > 0) {
    statusLabel = "Full Load";
    statusClass = "border-emerald-300/80 bg-emerald-50 text-emerald-900";
  }

  const handleCopySlip = async () => {
    if (enrolledCount === 0) return;
    const lines = [
      "CIT-U BS Computer Engineering — Study Load Slip",
      `Total Enrolled: ${enrolledUnits}/${totalAvailableUnits} Units (${enrolledCount} of ${totalCourses} courses) · ${weeklyHours} hrs/wk`,
      "",
      ...enrolledList.map((c) => {
        const meta = COURSE_META[c.code];
        return `• ${c.code} (${meta?.section ?? "H1"}) — ${c.title} [${c.units}u] | ${meta?.scheduleLabel ?? "TBA"}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
  };

  return (
    <aside
      aria-label="Study Load Summary Slip"
      className="rounded-2xl border border-[#E6DFD5] bg-white p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)] lg:sticky lg:top-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#1C1917]">
            Study Load Slip
          </h2>
          <p className="mt-0.5 text-xs text-[#6B625A]">
            Live enrollment assessment
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1.5 tabular-nums">
          <span className="text-3xl font-bold tracking-tight text-[#1C1917]">
            {enrolledUnits}
          </span>
          <span className="text-sm text-[#6B625A]">
            / {totalAvailableUnits} units
          </span>
        </div>
        <span className="font-mono text-xs font-medium text-[#6B625A] tabular-nums">
          {totalLecUnits}L · {totalLabUnits}LAB
        </span>
      </div>

      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
        <div
          className="h-full rounded-full bg-[#7C1D2A] transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-[#6B625A] tabular-nums">
        <span>
          {enrolledCount} of {totalCourses} courses selected
        </span>
        <span className="font-medium text-[#1C1917]">
          {weeklyHours} hrs/wk
        </span>
      </div>

      {enrolledCount > 0 && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
            conflicts.length === 0
              ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4 shrink-0"
          >
            {conflicts.length === 0 ? (
              <path
                d="m5 10.5 3.2 3.2L15 7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M10 6v4.5M10 14h.01"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
          <span>
            {conflicts.length === 0
              ? "Zero schedule conflicts detected"
              : `Time overlap: ${conflicts.join(", ")}`}
          </span>
        </div>
      )}

      <div className="mt-5 border-t border-[#EFEAE2] pt-4">
        <div className="flex items-center justify-between text-xs font-semibold text-[#6B625A]">
          <span>Selected Courses</span>
          <span className="tabular-nums">{enrolledCount}</span>
        </div>

        {enrolledCount === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-[#DDD5C9] bg-[#FAF8F5] px-4 py-6 text-center">
            <p className="text-xs font-medium text-[#575049]">
              No courses in your study load yet.
            </p>
            <p className="mt-1 text-xs text-[#8A7F75]">
              Click <strong className="text-[#1C1917]">Enroll Now</strong> on
              any course card to add it here and plot your schedule.
            </p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {enrolledList.map((course) => {
              const meta = COURSE_META[course.code];
              return (
                <li
                  key={course.code}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#7C1D2A]">
                        {course.code}
                      </span>
                      {meta && (
                        <span className="text-[11px] font-medium text-[#8A7F75]">
                          {meta.section}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-medium text-[#1C1917]">
                      {course.title}
                    </p>
                    {meta && (
                      <p className="mt-0.5 text-[11px] text-[#6B625A]">
                        {meta.scheduleLabel}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#1C1917] tabular-nums">
                    {course.units}u
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-5 flex gap-2 border-t border-[#EFEAE2] pt-4 print:hidden">
        <button
          type="button"
          onClick={handleCopySlip}
          disabled={enrolledCount === 0}
          className="flex-1 min-h-10 rounded-xl bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A] disabled:cursor-not-allowed disabled:bg-[#E6DFD5] disabled:text-[#8A7F75] cursor-pointer"
        >
          {copied ? "Copied Summary" : "Copy Study Load"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          disabled={enrolledCount === 0}
          className="min-h-10 rounded-xl border border-[#D8CFC3] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#7C1D2A] hover:text-[#7C1D2A] disabled:cursor-not-allowed disabled:border-[#EFEAE2] disabled:text-[#A89F95] cursor-pointer"
        >
          Print
        </button>
      </div>
    </aside>
  );
}

const GRID_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16]; // 8 AM to 4 PM
const START_HOUR = 8;
const ROW_HEIGHT = 48; // px per hour

export function WeeklySchedule() {
  const { enrolledCourses } = useLoadTracker();
  const enrolledList = Object.values(enrolledCourses);

  const weeklyHours = enrolledList.reduce((sum, c) => {
    const slots = COURSE_META[c.code]?.slots ?? [];
    return sum + slots.reduce((s, slot) => s + (slot.endHour - slot.startHour), 0);
  }, 0);

  const entriesByDay: Record<
    DayOfWeek,
    {
      code: string;
      title: string;
      room: string;
      startHour: number;
      endHour: number;
      accentBg: string;
      accentBorder: string;
      accentText: string;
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
    if (!meta) return;
    meta.slots.forEach((slot) => {
      entriesByDay[slot.day].push({
        code: course.code,
        title: course.title,
        room: meta.room,
        startHour: slot.startHour,
        endHour: slot.endHour,
        accentBg: meta.accentBg,
        accentBorder: meta.accentBorder,
        accentText: meta.accentText,
      });
    });
  });

  DAYS.forEach((day) => {
    entriesByDay[day].sort((a, b) => a.startHour - b.startHour);
  });

  return (
    <section
      aria-label="Weekly Class Schedule"
      className="mt-8 rounded-2xl border border-[#E6DFD5] bg-white p-4 sm:p-6 shadow-[0_2px_10px_rgba(28,25,23,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EFEAE2]">
        <div className="flex items-center gap-2.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            className="h-5 w-5 text-[#7C1D2A]"
          >
            <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
            <path d="M6.5 2.5v3M13.5 2.5v3M3 8.5h14" strokeLinecap="round" />
          </svg>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#1C1917]">
            Weekly Class Schedule
          </h2>
        </div>
        <span className="inline-flex items-center rounded-full border border-[#E6DFD5] bg-[#FAF8F5] px-3 py-1 font-mono text-xs font-semibold text-[#575049] tabular-nums">
          {weeklyHours} hrs/wk
        </span>
      </div>

      {/* Mobile Day-by-Day Agenda (zero horizontal scrolling) */}
      <div className="mt-4 space-y-2.5 md:hidden">
        {enrolledList.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#DDD5C9] bg-[#FAF8F5] px-4 py-6 text-center text-xs text-[#6B625A]">
            Enroll in any course above to automatically plot your weekly class
            schedule.
          </p>
        ) : (
          DAYS.map((day) => {
            const items = entriesByDay[day];
            if (items.length === 0) return null;
            return (
              <div
                key={day}
                className="rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] p-3"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B625A]">
                  {FULL_DAY_NAME[day]}
                </p>
                <div className="mt-2 space-y-2">
                  {items.map((item) => (
                    <div
                      key={`${day}-${item.code}`}
                      className={`rounded-lg border px-3 py-2 ${item.accentBg} ${item.accentBorder} ${item.accentText}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold">
                          {item.code}
                        </span>
                        <span className="font-mono text-[11px] font-medium tabular-nums">
                          {formatHour(item.startHour)} – {formatHour(item.endHour)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold">
                        {item.title}
                      </p>
                      <p className="text-[11px] opacity-80">{item.room}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop 5-Day Timetable Grid */}
      <div className="mt-4 hidden md:block">
        <div className="grid grid-cols-[76px_repeat(5,minmax(0,1fr))] border-b border-[#E6DFD5] pb-2 text-xs font-semibold text-[#575049]">
          <div className="pl-1 text-[#8A7F75]">Time</div>
          {DAYS.map((day) => (
            <div key={day} className="text-center">
              {FULL_DAY_NAME[day]}
            </div>
          ))}
        </div>

        <div className="relative grid grid-cols-[76px_repeat(5,minmax(0,1fr))]">
          {/* Time Column */}
          <div>
            {GRID_HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: ROW_HEIGHT }}
                className="flex items-start pr-3 pt-1 text-right font-mono text-[11px] text-[#8A7F75] tabular-nums"
              >
                {formatHour(hour)}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {DAYS.map((day) => (
            <div
              key={day}
              className="relative border-l border-[#EFEAE2]"
              style={{ height: GRID_HOURS.length * ROW_HEIGHT }}
            >
              {GRID_HOURS.map((hour) => (
                <div
                  key={hour}
                  style={{ height: ROW_HEIGHT }}
                  className="border-b border-[#F3EFE9]"
                />
              ))}

              {entriesByDay[day].map((item) => {
                const top = (item.startHour - START_HOUR) * ROW_HEIGHT + 2;
                const height = (item.endHour - item.startHour) * ROW_HEIGHT - 4;
                return (
                  <div
                    key={`${day}-${item.code}`}
                    style={{ top, height }}
                    className={`absolute inset-x-1.5 overflow-hidden rounded-lg border px-2 py-1.5 transition-all duration-200 ${item.accentBg} ${item.accentBorder} ${item.accentText}`}
                  >
                    <p className="font-mono text-[11px] font-bold leading-tight">
                      {item.code}
                    </p>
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
          <p className="mt-3 text-center text-xs text-[#8A7F75]">
            Enroll in any course above to plot your Monday–Friday class
            schedule.
          </p>
        )}
      </div>
    </section>
  );
}
