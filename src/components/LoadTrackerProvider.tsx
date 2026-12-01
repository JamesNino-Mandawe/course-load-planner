"use client";

import { createContext, useCallback, useContext, useState } from "react";

interface LoadTrackerContextValue {
  enrolledUnitsByCode: Record<string, number>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  updateCourseEnrollment: (code: string, units: number, enrolled: boolean) => void;
}

const LoadTrackerContext = createContext<LoadTrackerContextValue | null>(null);

export function LoadTrackerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [enrolledUnitsByCode, setEnrolledUnitsByCode] = useState<
    Record<string, number>
  >({});
  const [searchQuery, setSearchQuery] = useState("");

  const updateCourseEnrollment = useCallback(
    (code: string, units: number, enrolled: boolean) => {
      setEnrolledUnitsByCode((prev) => {
        const next = { ...prev };
        if (enrolled) {
          next[code] = units;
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
        enrolledUnitsByCode,
        searchQuery,
        setSearchQuery,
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

interface LoadSummaryBarProps {
  totalAvailableUnits: number;
  totalCourses: number;
}

export function LoadSummaryBar({
  totalAvailableUnits,
  totalCourses,
}: LoadSummaryBarProps) {
  const { enrolledUnitsByCode, searchQuery, setSearchQuery } = useLoadTracker();

  const enrolledCodes = Object.keys(enrolledUnitsByCode);
  const enrolledCount = enrolledCodes.length;
  const enrolledUnits = Object.values(enrolledUnitsByCode).reduce(
    (sum, units) => sum + units,
    0
  );
  const progressPercent =
    totalAvailableUnits > 0
      ? Math.round((enrolledUnits / totalAvailableUnits) * 100)
      : 0;

  let loadStatus = "No Active Load";
  let statusBadgeClass = "bg-slate-100 text-slate-600 border-slate-200";

  if (enrolledUnits > 0 && enrolledUnits < 6) {
    loadStatus = "Light Load";
    statusBadgeClass = "bg-amber-50 text-amber-800 border-amber-200";
  } else if (enrolledUnits >= 6 && enrolledUnits < totalAvailableUnits) {
    loadStatus = "Active Load";
    statusBadgeClass = "bg-sky-50 text-sky-800 border-sky-200";
  } else if (enrolledUnits >= totalAvailableUnits && totalAvailableUnits > 0) {
    loadStatus = "Full Load";
    statusBadgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200";
  }

  return (
    <section
      aria-label="Study load summary and course search"
      className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Enrolled Units Tracker
            </p>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass}`}
            >
              {loadStatus}
            </span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {enrolledUnits}
            </span>
            <span className="text-sm text-slate-500">
              / {totalAvailableUnits} units ({enrolledCount} of {totalCourses}{" "}
              courses)
            </span>
          </div>
        </div>

        <div className="w-full sm:w-72">
          <label htmlFor="course-search" className="sr-only">
            Search courses by code or title
          </label>
          <div className="relative">
            <input
              id="course-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code or title (e.g. CPE363)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-700/15"
            />
            {searchQuery.trim() !== "" && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span>Semester Load Progress</span>
          <span className="font-mono font-semibold text-slate-700">
            {progressPercent}%
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
