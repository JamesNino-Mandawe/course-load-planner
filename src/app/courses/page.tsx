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
    <div className="relative min-h-screen text-white">
      <AmbientBackdrop />

      <LoadTrackerProvider courses={courses}>
        {/* Sticky Midnight Glass Top Bar */}
        <nav
          aria-label="Academic workspace navigation"
          className="sticky top-0 z-30 border-b border-[#38BDF8]/20 bg-[#060B22]/80 backdrop-blur-xl print:hidden"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3 text-sm sm:text-base font-bold text-[#BFDBFE]">
              <span
                className="h-3 w-3 rounded-full bg-[#38BDF8] shadow-[0_0_12px_#38bdf8]"
                aria-hidden="true"
              />
              <span className="font-black tracking-tight text-white">
                CIT University
              </span>
              <span className="text-[#38BDF8]/40">/</span>
              <span className="truncate font-bold text-[#93C5FD]">
                BS Computer Engineering
              </span>
            </div>

            <LiveNavPill totalAvailableUnits={totalAvailableUnits} />
          </div>
        </nav>

        {/* Centered Single-Flow Engineering Command Workspace */}
        <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <header className="mx-auto mb-10 max-w-3xl text-center">
            <h1 className="flex flex-col items-center text-5xl sm:text-7xl font-black tracking-tight text-white text-balance leading-[1.04]">
              <span>Course Load Planner</span>
              <HeroTypewriter />
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base sm:text-xl font-medium leading-relaxed text-[#CBD5E1]">
              Engineered for{" "}
              <strong className="font-extrabold text-white">
                CIT University Computer Engineering
              </strong>
              . Configure sections, resolve schedule conflicts automatically,
              and preview your live weekly timetable.
            </p>
          </header>

          {/* Horizontal Live Telemetry Command Strip */}
          <StudioCommandStrip
            totalAvailableUnits={totalAvailableUnits}
            totalCourses={courses.length}
          />

          {/* Workspace Switcher + Search/Filter/Sort */}
          <WorkspaceSwitchBar totalCourses={courses.length} />

          {/* Course Catalog View (2x2 Spacious Grid, Server-Mapped) */}
          <CatalogViewShell>
            <section
              aria-label="Available CPE courses"
              className="grid grid-cols-1 gap-6 sm:grid-cols-2"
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
          <TimetableAndSlipPanel totalAvailableUnits={totalAvailableUnits} />
        </main>
      </LoadTrackerProvider>
    </div>
  );
}
