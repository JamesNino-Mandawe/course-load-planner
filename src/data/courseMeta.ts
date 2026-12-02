export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri";

export interface ScheduleSlot {
  day: DayOfWeek;
  startHour: number; // 24-hour decimal, e.g. 9.0 = 9:00 AM, 13.5 = 1:30 PM
  endHour: number;
}

export interface CourseMeta {
  section: string;
  lecUnits: number;
  labUnits: number;
  scheduleLabel: string;
  room: string;
  instructor: string;
  category: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  slots: ScheduleSlot[];
}

export const COURSE_META: Record<string, CourseMeta> = {
  CPEPE361: {
    section: "H1",
    lecUnits: 2,
    labUnits: 1,
    scheduleLabel: "Mon / Thu · 1:30 PM – 3:00 PM",
    room: "GLE 603 / Lab 702",
    instructor: "Engr. M. Tampus",
    category: "Core Lab",
    accentBg: "bg-rose-950/10",
    accentBorder: "border-rose-900/30",
    accentText: "text-rose-950",
    slots: [
      { day: "Mon", startHour: 13.5, endHour: 15.0 },
      { day: "Thu", startHour: 13.5, endHour: 15.0 },
    ],
  },
  CPE363: {
    section: "H1",
    lecUnits: 2,
    labUnits: 1,
    scheduleLabel: "Mon / Thu · 10:30 AM – 12:00 PM",
    room: "GLE 601 / Lab 701",
    instructor: "Engr. R. Villanueva",
    category: "Design Studio",
    accentBg: "bg-amber-500/15",
    accentBorder: "border-amber-600/30",
    accentText: "text-amber-950",
    slots: [
      { day: "Mon", startHour: 10.5, endHour: 12.0 },
      { day: "Thu", startHour: 10.5, endHour: 12.0 },
    ],
  },
  ES085: {
    section: "H2",
    lecUnits: 1,
    labUnits: 1,
    scheduleLabel: "Tue / Fri · 9:00 AM – 10:30 AM",
    room: "NGE 402 / Lab 404",
    instructor: "Engr. S. Cortes",
    category: "Programming",
    accentBg: "bg-teal-600/12",
    accentBorder: "border-teal-700/30",
    accentText: "text-teal-950",
    slots: [
      { day: "Tue", startHour: 9.0, endHour: 10.5 },
      { day: "Fri", startHour: 9.0, endHour: 10.5 },
    ],
  },
  CPE463: {
    section: "H1",
    lecUnits: 3,
    labUnits: 1,
    scheduleLabel: "Tue / Fri · 1:00 PM – 3:00 PM",
    room: "GLE 703 / Arch Lab",
    instructor: "Engr. J. Semblante",
    category: "Hardware Systems",
    accentBg: "bg-indigo-600/12",
    accentBorder: "border-indigo-700/30",
    accentText: "text-indigo-950",
    slots: [
      { day: "Tue", startHour: 13.0, endHour: 15.0 },
      { day: "Fri", startHour: 13.0, endHour: 15.0 },
    ],
  },
};

export const DAYS: DayOfWeek[] = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export const FULL_DAY_NAME: Record<DayOfWeek, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
};

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const minutes = Math.round((hour - whole) * 60);
  const period = whole >= 12 ? "PM" : "AM";
  const displayHour = whole > 12 ? whole - 12 : whole === 0 ? 12 : whole;
  return `${displayHour}:${minutes.toString().padStart(2, "0")} ${period}`;
}

export function detectScheduleConflicts(enrolledCodes: string[]): string[] {
  const conflicts: string[] = [];
  for (let i = 0; i < enrolledCodes.length; i++) {
    for (let j = i + 1; j < enrolledCodes.length; j++) {
      const codeA = enrolledCodes[i];
      const codeB = enrolledCodes[j];
      const slotsA = COURSE_META[codeA]?.slots ?? [];
      const slotsB = COURSE_META[codeB]?.slots ?? [];

      const overlaps = slotsA.some((a) =>
        slotsB.some(
          (b) =>
            a.day === b.day &&
            a.startHour < b.endHour &&
            b.startHour < a.endHour
        )
      );

      if (overlaps) {
        conflicts.push(`${codeA} & ${codeB}`);
      }
    }
  }
  return conflicts;
}
