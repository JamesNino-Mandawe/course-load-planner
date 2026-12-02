import AmbientBackdrop from "@/components/AmbientBackdrop";
import CourseCard from "@/components/CourseCard";
import HeroTypewriter from "@/components/HeroTypewriter";
import {
  CatalogViewShell,
  FilterEmptyState,
  LiveNavPill,
  LoadTrackerProvider,
  StudioCommandStrip,
  TimetableAndSlipPanel,
  WorkspaceSwitchBar,
} from "@/components/LoadTrackerProvider";
import ThemeToggle from "@/components/ThemeToggle";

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
    <div className="relative min-h-screen text-[#181512] transition-colors duration-300 dark:text-stone-100">
      <AmbientBackdrop />

      <LoadTrackerProvider courses={courses}>
        {/* Sticky Floating Glass Top Bar */}
        <nav
          aria-label="Academic workspace navigation"
          className="sticky top-0 z-30 border-b border-[#E4DDD2]/85 bg-[#FAF7F2]/80 backdrop-blur-xl dark:border-white/10 dark:bg-[#0B0A0C]/80 print:hidden"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#575049] dark:text-stone-300">
              <span
                className="h-3 w-3 rounded-full bg-[#881337] dark:bg-[#FB7185]"
                aria-hidden="true"
              />
              <span className="font-extrabold text-[#181512] dark:text-white">
                CIT University
              </span>
              <span className="text-[#C7BEB2] dark:text-stone-600">/</span>
              <span className="truncate font-semibold">
                BS Computer Engineering
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <LiveNavPill totalAvailableUnits={totalAvailableUnits} />
              <ThemeToggle />
            </div>
          </div>
        </nav>

        {/* Centered Single-Flow Studio Container */}
        <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <header className="mx-auto mb-9 max-w-3xl text-center">
            <h1 className="flex flex-col items-center text-4xl sm:text-6xl font-extrabold tracking-tight text-[#181512] dark:text-white text-balance leading-[1.08]">
              <span>Course Load Planner</span>
              <HeroTypewriter />
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg font-medium leading-relaxed text-[#4F4740] dark:text-stone-300">
              Organize your{" "}
              <strong className="font-extrabold text-[#181512] dark:text-white">
                CIT University Computer Engineering
              </strong>{" "}
              semester in one clear workspace. Pick sections, catch schedule
              overlaps instantly, and export your live weekly timetable.
            </p>
          </header>

          {/* Horizontal Live Command Strip */}
          <StudioCommandStrip
            totalAvailableUnits={totalAvailableUnits}
            totalCourses={courses.length}
          />

          {/* Clean View Switcher + Search/Filter/Sort */}
          <WorkspaceSwitchBar totalCourses={courses.length} />

          {/* Course Catalog View (2x2 Spacious Grid, Server-Mapped) */}
          <CatalogViewShell>
            <section
              aria-label="Available CPE courses"
              className="grid grid-cols-1 gap-5 sm:grid-cols-2"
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

          {/* Timetable & Study Load Slip View */}
          <TimetableAndSlipPanel totalAvailableUnits={totalAvailableUnits} />

          <footer className="mt-14 flex flex-col items-center justify-between gap-2 border-t border-[#E4DDD2]/85 pt-6 text-sm font-medium text-[#6B625A] dark:border-white/10 dark:text-stone-400 sm:flex-row">
            <p>
              <strong className="font-bold text-[#181512] dark:text-stone-200">
                Cebu Institute of Technology University
              </strong>{" "}
              · CPEPE361 Course Load Planner
            </p>
            <p className="font-mono text-xs font-semibold">
              1st Semester AY 2026 to 2027 · Next.js &amp; TypeScript
            </p>
          </footer>
        </main>
      </LoadTrackerProvider>
    </div>
  );
}
