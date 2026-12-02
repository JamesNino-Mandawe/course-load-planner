import AmbientBackdrop from "@/components/AmbientBackdrop";
import CourseCard from "@/components/CourseCard";
import {
  FilterEmptyState,
  FilterToolbar,
  LoadTrackerProvider,
  StudyLoadSlip,
  WeeklySchedule,
} from "@/components/LoadTrackerProvider";
import ThemeToggle from "@/components/ThemeToggle";

interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
}

export default function CoursesPage() {
  // CIT-U CPE 1st Semester Load Dataset (from the final slide)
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
    <div className="relative min-h-screen text-[#1C1917] transition-colors duration-300 dark:text-stone-100">
      <AmbientBackdrop />

      {/* Minimal Top Bar */}
      <nav
        aria-label="Academic workspace navigation"
        className="border-b border-[#E6DFD5]/80 bg-white/70 backdrop-blur-md dark:border-white/10 dark:bg-stone-950/65 print:hidden"
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[#575049] dark:text-stone-400">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#7C1D2A] dark:bg-[#FB7185]"
              aria-hidden="true"
            />
            <span className="font-bold text-[#1C1917] dark:text-white">
              CIT-U
            </span>
            <span className="text-[#C7BEB2] dark:text-stone-700">/</span>
            <span>BS Computer Engineering</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex font-mono text-[11px] font-medium text-[#8A7F75] dark:text-stone-400">
              AY 2026–2027 · 1st Sem
            </span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl px-4 py-9 sm:px-6 sm:py-12">
        <header className="mb-8 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1C1917] dark:text-white text-balance">
            Course Load Planner
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#575049] dark:text-stone-400">
            Choose sections, manage your active CIT-U CPE study load, resolve
            schedule conflicts automatically, and export your weekly timetable.
          </p>
        </header>

        <LoadTrackerProvider courses={courses}>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              <FilterToolbar totalCourses={courses.length} />

              <section
                aria-label="Available CPE courses"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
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
            </div>

            <StudyLoadSlip
              totalAvailableUnits={totalAvailableUnits}
              totalCourses={courses.length}
            />
          </div>

          <WeeklySchedule />
        </LoadTrackerProvider>

        <footer className="mt-12 flex flex-col gap-2 border-t border-[#E6DFD5]/80 pt-5 text-xs text-[#8A7F75] dark:border-white/10 dark:text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Cebu Institute of Technology – University · CPEPE361 Course Load
            Planner
          </p>
          <p className="font-mono">Next.js App Router · TypeScript</p>
        </footer>
      </main>
    </div>
  );
}
