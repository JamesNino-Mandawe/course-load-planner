import AmbientBackdrop from "@/components/AmbientBackdrop";
import CourseCard from "@/components/CourseCard";
import HeroTypewriter from "@/components/HeroTypewriter";
import {
  CatalogViewShell,
  FilterEmptyState,
  LoadTrackerProvider,
  StudioCommandStrip,
  TimetableAndSlipPanel,
  WorkspaceSwitchBar,
} from "@/components/LoadTrackerProvider";
import WelcomeSplash from "@/components/WelcomeSplash";

interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
}

export default function CoursesPage() {
  // CIT University CPE 1st Semester Load Dataset (from the final slide)
  const courses: Course[] = [
    { id: "c1", code: "CPEPE361", title: "Software Development 1", units: 3 },
    { id: "c2", code: "CPE363", title: "Software Design", units: 3 },
    { id: "c3", code: "ES085", title: "Computer Programming 2", units: 2 },
    { id: "c4", code: "CPE463", title: "Computer Architecture", units: 4 },
  ];

  const totalAvailableUnits = courses.reduce(
    (sum, course) => sum + course.units,
    0
  );

  return (
    <div className="relative min-h-screen text-[#181512]">
      <WelcomeSplash />
      <AmbientBackdrop />

      <LoadTrackerProvider courses={courses}>
        {/* Signature Top Brand Header with Crest & Live Typewriter Pill */}
        <header className="sticky top-0 z-30 border-b border-[#E4DDD2]/90 bg-[#FAF6F0]/88 backdrop-blur-xl shadow-[0_2px_16px_rgba(24,21,18,0.03)] print:hidden">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#881337] to-[#B45309] text-white shadow-[0_6px_18px_rgba(136,19,55,0.28)]"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                  <path d="M9 7h6M9 11h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-none text-[#181512]">
                  Course Load{" "}
                  <span className="text-[#881337]">Planner</span>
                </h1>
                <p className="mt-1 text-xs font-medium tracking-wide text-[#787067]">
                  CIT University · BS Computer Engineering
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2.5 self-start sm:self-auto rounded-full border border-[#E4DDD2] bg-white/90 px-4 py-2 text-sm sm:text-base font-semibold shadow-xs">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#881337] animate-pulse"
              />
              <HeroTypewriter />
            </div>
          </div>
        </header>

        {/* Aligned Asymmetric Workspace: Left Description + Lowered Summary Card | Right Horizontal Course Modules */}
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[330px_minmax(0,1fr)]">
            {/* LEFT COLUMN: Justified Calm Description Above the Lowered Standby / In Progress Card */}
            <div className="space-y-5 lg:sticky lg:top-24">
              <p className="px-1 text-justify text-sm sm:text-[15px] font-normal leading-relaxed text-[#4F4740]">
                Organize your{" "}
                <span className="font-semibold text-[#181512]">
                  CIT University Computer Engineering
                </span>{" "}
                semester in one calm workspace. Pick sections, catch schedule
                overlaps automatically, and export your live weekly timetable.
              </p>

              <StudioCommandStrip
                totalAvailableUnits={totalAvailableUnits}
                totalCourses={courses.length}
              />
            </div>

            {/* RIGHT COLUMN: Mode Switcher + Horizontal Course Module Stack / Timetable */}
            <div className="min-w-0">
              <WorkspaceSwitchBar totalCourses={courses.length} />

              {/* Horizontal Course Module Stack (Server-Mapped) */}
              <CatalogViewShell>
                <section
                  aria-label="Available CPE courses"
                  className="flex flex-col gap-4"
                >
                  {courses.map((course) => (
                    <CourseCard
                      key={course.id}
                      code={course.code}
                      title={course.title}
                      units={course.units}
                    />
                  ))}
                  <FilterEmptyState courses={courses} />
                </section>
              </CatalogViewShell>

              {/* Weekly Timetable & Study Load Slip View */}
              <TimetableAndSlipPanel
                totalAvailableUnits={totalAvailableUnits}
              />
            </div>
          </div>
        </main>
      </LoadTrackerProvider>
    </div>
  );
}
