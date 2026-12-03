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
    <div className="relative min-h-screen text-white">
      <WelcomeSplash />
      <AmbientBackdrop />

      <LoadTrackerProvider courses={courses}>
        {/* Sticky Midnight Glass Top Bar */}
        <nav
          aria-label="Academic workspace navigation"
          className="sticky top-0 z-30 border-b border-[#38BDF8]/20 bg-[#060B22]/80 backdrop-blur-xl print:hidden"
        >
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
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

        {/* Asymmetric Left-Cockpit + Right-Stage Engineering Workspace */}
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
            {/* LEFT COCKPIT: Editorial Title + Live Telemetry Gauge & Dock */}
            <div className="space-y-6 lg:sticky lg:top-20">
              <header>
                <h1 className="flex flex-col items-start text-4xl sm:text-5xl font-black tracking-tight text-white leading-[1.05]">
                  <span>Course Load Planner</span>
                  <HeroTypewriter />
                </h1>
                <p className="mt-4 text-base font-medium leading-relaxed text-[#CBD5E1]">
                  Engineered for{" "}
                  <strong className="font-extrabold text-white">
                    CIT University Computer Engineering
                  </strong>
                  . Configure sections, auto resolve schedule clashes, and map
                  your live weekly timetable.
                </p>
              </header>

              <StudioCommandStrip
                totalAvailableUnits={totalAvailableUnits}
                totalCourses={courses.length}
              />
            </div>

            {/* RIGHT MAIN STAGE: Mode Bar + Horizontal Course Module Stack / Timetable */}
            <div className="min-w-0">
              <div className="-mt-7">
                <WorkspaceSwitchBar totalCourses={courses.length} />
              </div>

              {/* Horizontal Engineering Module Stack (Server-Mapped) */}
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
