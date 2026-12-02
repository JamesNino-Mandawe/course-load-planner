import CourseCard from "@/components/CourseCard";
import {
  FilterEmptyState,
  FilterToolbar,
  LoadTrackerProvider,
  StudyLoadSlip,
  WeeklySchedule,
} from "@/components/LoadTrackerProvider";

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
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      {/* Top Academic Utility Bar */}
      <nav
        aria-label="Academic workspace navigation"
        className="border-b border-[#E6DFD5] bg-white/90 backdrop-blur-xs print:hidden"
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-[#575049]">
            <span
              className="h-2.5 w-2.5 rounded-full bg-[#7C1D2A]"
              aria-hidden="true"
            />
            <span className="font-bold text-[#1C1917]">CIT-U</span>
            <span className="text-[#C7BEB2]">/</span>
            <span>BS Computer Engineering</span>
            <span className="hidden sm:inline text-[#C7BEB2]">/</span>
            <span className="hidden sm:inline text-[#7C1D2A]">
              Study Load Workbench
            </span>
          </div>

          <span className="rounded-full border border-[#E6DFD5] bg-[#FAF8F5] px-3 py-1 font-mono text-[11px] font-semibold text-[#575049]">
            AY 2026–2027 · 1st Sem
          </span>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <header className="mb-7 max-w-2xl">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1C1917] text-balance">
            Course Load Planner
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#575049]">
            Pick your preferred section for each CIT-U CPE course, enroll to
            build your active study load, and preview your weekly timetable with
            live conflict detection.
          </p>
        </header>

        <LoadTrackerProvider courses={courses}>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_350px]">
            {/* Left Column: Search/Sort/Filter Toolbar + 4 Course Cards */}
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

            {/* Right Column: Sticky Study Load Slip */}
            <StudyLoadSlip
              totalAvailableUnits={totalAvailableUnits}
              totalCourses={courses.length}
            />
          </div>

          {/* Full-Width Live Weekly Class Schedule */}
          <WeeklySchedule />
        </LoadTrackerProvider>

        <footer className="mt-10 flex flex-col gap-2 border-t border-[#E6DFD5] pt-5 text-xs text-[#8A7F75] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Cebu Institute of Technology – University · BS Computer Engineering
            Study Load Planner
          </p>
          <p className="font-mono">Next.js App Router · TypeScript</p>
        </footer>
      </main>
    </div>
  );
}
