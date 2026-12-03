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
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
          {/* Rich Editorial Hero Cover */}
          <header className="relative mb-7 overflow-hidden rounded-3xl border border-[#DFD4C5] bg-gradient-to-br from-[#FFFDF9] via-[#FBF4EC] to-[#F5E7DC] px-6 py-7 text-center shadow-[0_14px_40px_rgba(136,19,55,0.08)] sm:px-10 sm:py-9 print:hidden">
            {/* Soft warm corner light washes */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-16 h-64 w-64 rounded-full bg-[#881337]/[0.11] blur-[65px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-12 h-64 w-64 rounded-full bg-[#D97706]/[0.14] blur-[70px]"
            />

            {/* Delicate architectural drafting grid inside the hero */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.38]"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(136, 19, 55, 0.16) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            />

            {/* Left & Right Decorative Engineering Circuit Line Art */}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 220"
              fill="none"
              className="pointer-events-none absolute left-0 top-1/2 hidden h-52 w-52 -translate-y-1/2 opacity-35 md:block"
            >
              <path
                d="M0 44 H78 V96 H128 M0 112 H56 V164 H116 M34 112 V68 H64"
                stroke="#881337"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="128" cy="96" r="4" fill="#881337" />
              <circle cx="116" cy="164" r="3.5" fill="#B45309" />
              <circle cx="64" cy="68" r="3" fill="#881337" />
            </svg>

            <svg
              aria-hidden="true"
              viewBox="0 0 220 220"
              fill="none"
              className="pointer-events-none absolute right-0 top-1/2 hidden h-52 w-52 -translate-y-1/2 opacity-35 md:block"
            >
              <path
                d="M220 56 H142 V108 H92 M220 132 H164 V178 H104 M186 132 V84 H156"
                stroke="#B45309"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="92" cy="108" r="4" fill="#B45309" />
              <circle cx="104" cy="178" r="3.5" fill="#881337" />
              <circle cx="156" cy="84" r="3" fill="#B45309" />
            </svg>

            {/* Foreground Hero Content */}
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E2D6C8] bg-white/90 px-4 py-1.5 text-xs font-semibold text-[#575049] shadow-xs">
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
                Organize your semester in one calm workspace. Pick sections,
                catch schedule overlaps automatically, and export your live
                weekly timetable.
              </p>

              {/* Subtle Editorial Semester Highlights Strip */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-[#575049]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D8C9] bg-white/80 px-3.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#881337]" />
                  {courses.length} Core CPE Courses
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D8C9] bg-white/80 px-3.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B45309]" />
                  {totalAvailableUnits} Available Units
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D8C9] bg-white/80 px-3.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Smart Clash Detection
                </span>
              </div>
            </div>
          </header>

          {/* Aligned Workspace: Left Dynamic-Height Sticky Card | Right Toolbar + 2x2 Course Grid */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
            {/* LEFT COLUMN: Compact Standby Card that expands naturally as courses are enrolled */}
            <div className="lg:sticky lg:top-6">
              <StudioCommandStrip
                totalAvailableUnits={totalAvailableUnits}
                totalCourses={courses.length}
              />
            </div>

            {/* RIGHT COLUMN: Toolbar Directly Above Software Development 1 + 2x2 Course Grid */}
            <div className="flex min-w-0 flex-col gap-5">
              <WorkspaceSwitchBar totalCourses={courses.length} />

              <div>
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
