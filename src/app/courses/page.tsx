import CourseCard from "@/components/CourseCard";
import {
  LoadSummaryBar,
  LoadTrackerProvider,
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
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-6 sm:mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-rose-800">
          CIT-U Computer Engineering
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Course Load Planner
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Select courses below to manage your active study load and track your
          enrolled units in real time.
        </p>
      </header>

      <LoadTrackerProvider>
        <LoadSummaryBar
          totalAvailableUnits={totalAvailableUnits}
          totalCourses={courses.length}
        />

        <section
          aria-label="Available CPE courses"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
        >
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              code={course.code}
              title={course.title}
              units={course.units}
            />
          ))}
        </section>
      </LoadTrackerProvider>
    </main>
  );
}
