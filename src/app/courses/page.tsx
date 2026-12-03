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
        {/* Clean Top Title Bar with Moving Typewriter Animation */}
        <header className="sticky top-0 z-30 border-b border-[#E4DDD2]/90 bg-[#FAF7F2]/85 backdrop-blur-xl print:hidden">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:px-6">
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#181512]">
              Course Load Planner
            </h1>
            <div className="text-base sm:text-xl font-semibold">
              <HeroTypewriter />
            </div>
          </div>
        </header>

        {/* Aligned Asymmetric Workspace: Left Description + Lowered Summary Card | Right Horizontal Course Modules */}
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[330px_minmax(0,1fr)]">
            {/* LEFT COLUMN: Calm Description Above the Lowered Standby / In Progress Card */}
            <div className="space-y-5 lg:sticky lg:top-24">
              <p className="px-1 text-sm sm:text-[15px] font-normal leading-relaxed text-[#575049]">
                Organize your{" "}
                <span className="font-semibold text-[#181512]">
                  CIT University Computer Engineering
                </span>{" "}
                semester in one calm workspace. Pick sections, catch schedule
                overlaps, and export your live weekly timetable.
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
