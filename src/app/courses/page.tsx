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
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
          {/* Bold Editorial Hero Card Container */}
          <header className="mb-7 rounded-3xl border border-[#E4DDD2]/90 bg-white/88 px-6 py-7 text-center backdrop-blur-md shadow-[0_10px_34px_rgba(24,21,18,0.05)] sm:px-10 sm:py-9 print:hidden">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E4DDD2] bg-[#FAF7F2] px-4 py-1.5 text-xs font-semibold text-[#575049]">
              <span
                aria-hidden="true"
                className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#881337] to-[#B45309] text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3 w-3"
                >
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
                </svg>
              </span>
              <span>CIT University · BS Computer Engineering</span>
            </div>

            <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.06] text-[#181512]">
              Course Load <span className="text-[#881337]">Planner</span>
            </h1>

            <div className="mt-2 text-lg sm:text-2xl font-bold">
              <HeroTypewriter />
            </div>

            <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base font-normal leading-relaxed text-[#575049]">
              Organize your semester in one calm workspace. Pick sections, catch
              schedule overlaps automatically, and export your live weekly
              timetable.
            </p>
          </header>

          {/* Equal-Height Aligned Workspace: Left Standby Card | Right Toolbar + 2x2 Course Grid */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
            {/* LEFT COLUMN: Full-Height Standby Telemetry Card */}
            <div className="h-full">
              <StudioCommandStrip
                totalAvailableUnits={totalAvailableUnits}
                totalCourses={courses.length}
              />
            </div>

            {/* RIGHT COLUMN: Toolbar Directly Above Software Development 1 + 2x2 Course Grid */}
            <div className="flex min-w-0 h-full flex-col gap-5">
              <WorkspaceSwitchBar totalCourses={courses.length} />

              <div className="flex-1">
                <CatalogViewShell>
                  <section
                    aria-label="Available CPE courses"
                    className="grid h-full grid-cols-1 gap-5 sm:grid-cols-2"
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

                <TimetableAndSlipPanel
                  totalAvailableUnits={totalAvailableUnits}
                />
              </div>
            </div>
          </div>
        </main>
      </LoadTrackerProvider>
    </div>
  );
}
