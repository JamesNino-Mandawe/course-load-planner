export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri";

export interface ScheduleSlot {
  day: DayOfWeek;
  startHour: number; // 24-hour decimal, e.g. 9.0 = 9:00 AM, 13.5 = 1:30 PM
  endHour: number;
}

export interface SectionOption {
  id: string; // e.g. "H1" or "H2"
  seatsTaken: number;
  seatsMax: number;
  scheduleLabel: string;
  room: string;
  instructor: string;
  slots: ScheduleSlot[];
}

export interface CourseMeta {
  lecUnits: number;
  labUnits: number;
  category: string;
  prereq: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  accentDot: string;
  sections: SectionOption[];
}

export const COURSE_META: Record<string, CourseMeta> = {
  CPEPE361: {
    lecUnits: 2,
    labUnits: 1,
    category: "Core Software Lab",
    prereq: "ES085",
    accentBg: "bg-[#7C1D2A]/10",
    accentBorder: "border-[#7C1D2A]/35",
    accentText: "text-[#5E121D]",
    accentDot: "bg-[#7C1D2A]",
    sections: [
      {
        id: "H1",
        seatsTaken: 24,
        seatsMax: 40,
        scheduleLabel: "Mon / Thu · 1:30 PM – 3:00 PM",
        room: "GLE 603 / Lab 702",
        instructor: "Engr. M. Tampus",
        slots: [
          { day: "Mon", startHour: 13.5, endHour: 15.0 },
          { day: "Thu", startHour: 13.5, endHour: 15.0 },
        ],
      },
      {
        id: "H2",
        seatsTaken: 31,
        seatsMax: 40,
        scheduleLabel: "Mon / Thu · 3:30 PM – 5:00 PM",
        room: "GLE 605 / Lab 702",
        instructor: "Engr. M. Tampus",
        slots: [
          { day: "Mon", startHour: 15.5, endHour: 17.0 },
          { day: "Thu", startHour: 15.5, endHour: 17.0 },
        ],
      },
    ],
  },
  CPE363: {
    lecUnits: 2,
    labUnits: 1,
    category: "Design Studio",
    prereq: "CPEPE361",
    accentBg: "bg-amber-500/14",
    accentBorder: "border-amber-600/35",
    accentText: "text-amber-950",
    accentDot: "bg-amber-600",
    sections: [
      {
        id: "H1",
        seatsTaken: 19,
        seatsMax: 40,
        scheduleLabel: "Mon / Thu · 10:30 AM – 12:00 PM",
        room: "GLE 601 / Lab 701",
        instructor: "Engr. R. Villanueva",
        slots: [
          { day: "Mon", startHour: 10.5, endHour: 12.0 },
          { day: "Thu", startHour: 10.5, endHour: 12.0 },
        ],
      },
      {
        id: "H2",
        seatsTaken: 12,
        seatsMax: 40,
        scheduleLabel: "Mon / Thu · 1:30 PM – 3:00 PM",
        room: "GLE 604 / Lab 701",
        instructor: "Engr. R. Villanueva",
        slots: [
          { day: "Mon", startHour: 13.5, endHour: 15.0 },
          { day: "Thu", startHour: 13.5, endHour: 15.0 },
        ],
      },
    ],
  },
  ES085: {
    lecUnits: 1,
    labUnits: 1,
    category: "Programming",
    prereq: "ES084",
    accentBg: "bg-teal-600/12",
    accentBorder: "border-teal-700/35",
    accentText: "text-teal-950",
    accentDot: "bg-teal-600",
    sections: [
      {
        id: "H1",
        seatsTaken: 28,
        seatsMax: 40,
        scheduleLabel: "Tue / Fri · 9:00 AM – 10:30 AM",
        room: "NGE 402 / Lab 404",
        instructor: "Engr. S. Cortes",
        slots: [
          { day: "Tue", startHour: 9.0, endHour: 10.5 },
          { day: "Fri", startHour: 9.0, endHour: 10.5 },
        ],
      },
      {
        id: "H2",
        seatsTaken: 14,
        seatsMax: 40,
        scheduleLabel: "Wed · 9:00 AM – 12:00 PM",
        room: "NGE 404 / Lab 404",
        instructor: "Engr. S. Cortes",
        slots: [{ day: "Wed", startHour: 9.0, endHour: 12.0 }],
      },
    ],
  },
  CPE463: {
    lecUnits: 3,
    labUnits: 1,
    category: "Hardware Systems",
    prereq: "CPE361",
    accentBg: "bg-indigo-600/12",
    accentBorder: "border-indigo-700/35",
    accentText: "text-indigo-950",
    accentDot: "bg-indigo-600",
    sections: [
      {
        id: "H1",
        seatsTaken: 35,
        seatsMax: 40,
        scheduleLabel: "Tue / Fri · 1:00 PM – 3:00 PM",
        room: "GLE 703 / Arch Lab",
        instructor: "Engr. J. Semblante",
        slots: [
          { day: "Tue", startHour: 13.0, endHour: 15.0 },
          { day: "Fri", startHour: 13.0, endHour: 15.0 },
        ],
      },
      {
        id: "H2",
        seatsTaken: 16,
        seatsMax: 40,
        scheduleLabel: "Tue / Fri · 9:00 AM – 11:00 AM",
        room: "GLE 705 / Arch Lab",
        instructor: "Engr. J. Semblante",
        slots: [
          { day: "Tue", startHour: 9.0, endHour: 11.0 },
          { day: "Fri", startHour: 9.0, endHour: 11.0 },
        ],
      },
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

export function getSection(code: string, sectionId?: string): SectionOption | undefined {
  const meta = COURSE_META[code];
  if (!meta) return undefined;
  return meta.sections.find((s) => s.id === sectionId) ?? meta.sections[0];
}

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const minutes = Math.round((hour - whole) * 60);
  const period = whole >= 12 ? "PM" : "AM";
  const displayHour = whole > 12 ? whole - 12 : whole === 0 ? 12 : whole;
  return `${displayHour}:${minutes.toString().padStart(2, "0")} ${period}`;
}

export interface ScheduleConflict {
  pairLabel: string;
  codes: [string, string];
  day: DayOfWeek;
}

export function detectScheduleConflicts(
  enrolled: { code: string; sectionId: string }[]
): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  for (let i = 0; i < enrolled.length; i++) {
    for (let j = i + 1; j < enrolled.length; j++) {
      const a = enrolled[i];
      const b = enrolled[j];
      const slotsA = getSection(a.code, a.sectionId)?.slots ?? [];
      const slotsB = getSection(b.code, b.sectionId)?.slots ?? [];

      const match = slotsA.find((sa) =>
        slotsB.some(
          (sb) =>
            sa.day === sb.day &&
            sa.startHour < sb.endHour &&
            sb.startHour < sa.endHour
        )
      );

      if (match) {
        conflicts.push({
          pairLabel: `${a.code} (${a.sectionId}) & ${b.code} (${b.sectionId})`,
          codes: [a.code, b.code],
          day: match.day,
        });
      }
    }
  }
  return conflicts;
}
