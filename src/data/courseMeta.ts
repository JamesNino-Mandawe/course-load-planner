export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri";

export interface ScheduleSlot {
  day: DayOfWeek;
  startHour: number; // 24-hour decimal, e.g. 9.0 = 9:00 AM, 13.5 = 1:30 PM
  endHour: number;
}

export interface SectionOption {
  id: string; // "H1" | "H2"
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
  accentLight: string;
  accentDark: string;
  accentDot: string;
  sections: SectionOption[];
}

export const COURSE_META: Record<string, CourseMeta> = {
  CPEPE361: {
    lecUnits: 2,
    labUnits: 1,
    category: "Core Software Lab",
    prereq: "ES085",
    accentLight: "bg-[#881337] border-[#6E0E2B] text-white shadow-[0_3px_10px_rgba(136,19,55,0.28)]",
    accentDark: "dark:bg-[#BE123C] dark:border-[#FB7185]/60 dark:text-white",
    accentDot: "bg-[#7C1D2A] dark:bg-[#FB7185]",
    sections: [
      {
        id: "H1",
        seatsTaken: 24,
        seatsMax: 40,
        scheduleLabel: "Mon / Thu · 1:30 – 3:00 PM",
        room: "GLE 603",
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
        scheduleLabel: "Mon / Thu · 3:30 – 5:00 PM",
        room: "GLE 605",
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
    accentLight: "bg-[#B45309] border-[#92400E] text-white shadow-[0_3px_10px_rgba(180,83,9,0.28)]",
    accentDark: "dark:bg-[#D97706] dark:border-[#FCD34D]/60 dark:text-white",
    accentDot: "bg-amber-600 dark:bg-amber-400",
    sections: [
      {
        id: "H1",
        seatsTaken: 19,
        seatsMax: 40,
        scheduleLabel: "Mon / Thu · 10:30 – 12:00 PM",
        room: "GLE 601",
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
        scheduleLabel: "Mon / Thu · 1:30 – 3:00 PM",
        room: "GLE 604",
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
    accentLight: "bg-[#0F766E] border-[#115E59] text-white shadow-[0_3px_10px_rgba(15,118,110,0.28)]",
    accentDark: "dark:bg-[#0D9488] dark:border-[#5EEAD4]/60 dark:text-white",
    accentDot: "bg-teal-600 dark:bg-teal-400",
    sections: [
      {
        id: "H1",
        seatsTaken: 28,
        seatsMax: 40,
        scheduleLabel: "Tue / Fri · 9:00 – 10:30 AM",
        room: "NGE 402",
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
        room: "NGE 404",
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
    accentLight: "bg-[#3730A3] border-[#312E81] text-white shadow-[0_3px_10px_rgba(55,48,163,0.28)]",
    accentDark: "dark:bg-[#4F46E5] dark:border-[#A5B4FC]/60 dark:text-white",
    accentDot: "bg-indigo-600 dark:bg-indigo-400",
    sections: [
      {
        id: "H1",
        seatsTaken: 35,
        seatsMax: 40,
        scheduleLabel: "Tue / Fri · 1:00 – 3:00 PM",
        room: "GLE 703",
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
        scheduleLabel: "Tue / Fri · 9:00 – 11:00 AM",
        room: "GLE 705",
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

const ICS_DAY_CODE: Record<DayOfWeek, string> = {
  Mon: "MO",
  Tue: "TU",
  Wed: "WE",
  Thu: "TH",
  Fri: "FR",
};

const ICS_FIRST_DATE: Record<DayOfWeek, string> = {
  Mon: "20260810",
  Tue: "20260811",
  Wed: "20260812",
  Thu: "20260813",
  Fri: "20260814",
};

export function getSection(
  code: string,
  sectionId?: string
): SectionOption | undefined {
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

/**
 * Finds a single section switch that resolves existing schedule conflicts.
 */
export function findConflictResolution(
  enrolled: { code: string; sectionId: string }[]
): { code: string; targetSectionId: string } | null {
  const currentConflicts = detectScheduleConflicts(enrolled);
  if (currentConflicts.length === 0) return null;

  const conflictingCodes = new Set(currentConflicts.flatMap((c) => c.codes));

  for (const item of enrolled) {
    if (!conflictingCodes.has(item.code)) continue;
    const meta = COURSE_META[item.code];
    if (!meta) continue;

    for (const candidate of meta.sections) {
      if (candidate.id === item.sectionId) continue;
      const simulated = enrolled.map((e) =>
        e.code === item.code ? { ...e, sectionId: candidate.id } : e
      );
      if (detectScheduleConflicts(simulated).length < currentConflicts.length) {
        return { code: item.code, targetSectionId: candidate.id };
      }
    }
  }
  return null;
}

/**
 * Builds an RFC-5545 .ics calendar file for Google / Apple / Outlook Calendar.
 */
export function buildICSFile(
  enrolled: { code: string; title: string; units: number; sectionId: string }[]
): string {
  const pad2 = (n: number) => n.toString().padStart(2, "0");
  const toICSTime = (hour: number) => {
    const h = Math.floor(hour);
    const m = Math.round((hour - h) * 60);
    return `${pad2(h)}${pad2(m)}00`;
  };

  const events: string[] = [];

  enrolled.forEach((course) => {
    const sec = getSection(course.code, course.sectionId);
    if (!sec) return;
    sec.slots.forEach((slot) => {
      const dateStr = ICS_FIRST_DATE[slot.day];
      events.push(
        [
          "BEGIN:VEVENT",
          `UID:${course.code}-${course.sectionId}-${slot.day}@citu-planner`,
          `DTSTAMP:20260801T000000Z`,
          `DTSTART;TZID=Asia/Manila:${dateStr}T${toICSTime(slot.startHour)}`,
          `DTEND;TZID=Asia/Manila:${dateStr}T${toICSTime(slot.endHour)}`,
          `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAY_CODE[slot.day]};COUNT=18`,
          `SUMMARY:${course.code} (${course.sectionId}) - ${course.title}`,
          `LOCATION:${sec.room}, CIT-U`,
          `DESCRIPTION:Instructor: ${sec.instructor} | ${course.units} Units`,
          "END:VEVENT",
        ].join("\r\n")
      );
    });
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CIT-U CPE//Course Load Planner//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:CIT-U CPE Study Load",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}
