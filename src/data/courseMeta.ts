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
        scheduleLabel: "Mon / Thu · 1:30 to 3:00 PM",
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
        scheduleLabel: "Mon / Thu · 3:30 to 5:00 PM",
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
        scheduleLabel: "Mon / Thu · 10:30 to 12:00 PM",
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
        scheduleLabel: "Mon / Thu · 1:30 to 3:00 PM",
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
        scheduleLabel: "Tue / Fri · 9:00 to 10:30 AM",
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
        scheduleLabel: "Wed · 9:00 AM to 12:00 PM",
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
        scheduleLabel: "Tue / Fri · 1:00 to 3:00 PM",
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
        scheduleLabel: "Tue / Fri · 9:00 to 11:00 AM",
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

const SOLID_HEX_BY_CODE: Record<string, string> = {
  CPEPE361: "#881337",
  CPE363: "#B45309",
  ES085: "#0F766E",
  CPE463: "#3730A3",
};

/**
 * Generates a self-contained visual Study Load Slip + Weekly Schedule HTML file
 * that opens cleanly in any browser and prints/saves neatly as a PDF.
 */
export function buildVisualSlipHTML(
  enrolled: { code: string; title: string; units: number; sectionId: string }[],
  totalAvailableUnits: number
): string {
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const totalUnits = enrolled.reduce((sum, c) => sum + c.units, 0);
  const totalLec = enrolled.reduce(
    (sum, c) => sum + (COURSE_META[c.code]?.lecUnits ?? c.units),
    0
  );
  const totalLab = enrolled.reduce(
    (sum, c) => sum + (COURSE_META[c.code]?.labUnits ?? 0),
    0
  );
  const estFee = totalLec * 1150 + totalLab * 1850;
  const conflicts = detectScheduleConflicts(
    enrolled.map((c) => ({ code: c.code, sectionId: c.sectionId }))
  );

  let weeklyHours = 0;
  const byDay: Record<
    DayOfWeek,
    { code: string; sectionId: string; title: string; room: string; time: string; color: string }[]
  > = { Mon: [], Tue: [], Wed: [], Thu: [], Fri: [] };

  enrolled.forEach((course) => {
    const sec = getSection(course.code, course.sectionId);
    if (!sec) return;
    const isConflicting = conflicts.some((c) => c.codes.includes(course.code));
    const color = isConflicting
      ? "#DC2626"
      : (SOLID_HEX_BY_CODE[course.code] ?? "#881337");
    sec.slots.forEach((slot) => {
      weeklyHours += slot.endHour - slot.startHour;
      byDay[slot.day].push({
        code: course.code,
        sectionId: course.sectionId,
        title: course.title,
        room: sec.room,
        time: `${formatHour(slot.startHour)} to ${formatHour(slot.endHour)}`,
        color,
      });
    });
  });

  const rowsHTML = enrolled
    .map((c) => {
      const sec = getSection(c.code, c.sectionId);
      return `<tr>
        <td class="mono bold">${esc(c.code)}</td>
        <td class="mono">${esc(c.sectionId)}</td>
        <td><strong>${esc(c.title)}</strong></td>
        <td>${esc(sec?.scheduleLabel ?? "TBA")}</td>
        <td>${esc(sec?.room ?? "TBA")}</td>
        <td>${esc(sec?.instructor ?? "TBA")}</td>
        <td class="mono right bold">${c.units}</td>
      </tr>`;
    })
    .join("");

  const dayColsHTML = DAYS.map((day) => {
    const cards =
      byDay[day].length === 0
        ? `<div class="empty-day">Free Day</div>`
        : byDay[day]
            .map(
              (item) => `<div class="slot-card" style="background:${item.color}">
                <div class="slot-top"><span>${esc(item.code)}</span><span>${esc(item.sectionId)}</span></div>
                <div class="slot-title">${esc(item.title)}</div>
                <div class="slot-meta">${esc(item.time)}</div>
                <div class="slot-meta">${esc(item.room)}</div>
              </div>`
            )
            .join("");
    return `<div class="day-col"><div class="day-head">${FULL_DAY_NAME[day]}</div>${cards}</div>`;
  }).join("");

  const generatedOn = new Date().toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CIT-U CPE Study Load Slip</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f7f4ef; color: #181512; padding: 32px 20px; line-height: 1.5; }
  .sheet { max-width: 960px; margin: 0 auto; background: #fff; border: 1px solid #e4ddd2; border-radius: 20px; padding: 32px; box-shadow: 0 12px 36px rgba(24,21,18,0.06); }
  .top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #881337; padding-bottom: 18px; }
  .brand { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #881337; }
  h1 { font-size: 26px; font-weight: 800; margin-top: 4px; letter-spacing: -0.02em; }
  .sub { font-size: 13px; color: #6b625a; margin-top: 2px; }
  .print-btn { background: #881337; color: #fff; border: none; border-radius: 10px; padding: 10px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
  .print-btn:hover { background: #6e0e2b; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; margin: 22px 0; }
  .stat { background: #faf8f5; border: 1px solid #ece5db; border-radius: 14px; padding: 14px 16px; }
  .stat-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #787067; font-weight: 700; }
  .stat-val { font-size: 20px; font-weight: 800; margin-top: 4px; font-variant-numeric: tabular-nums; }
  h2 { font-size: 15px; font-weight: 700; margin: 24px 0 12px; color: #181512; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #787067; padding: 10px 10px; border-bottom: 1px solid #e4ddd2; background: #faf8f5; }
  td { padding: 11px 10px; border-bottom: 1px solid #f0eae1; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .bold { font-weight: 700; }
  .right { text-align: right; }
  .week { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }
  .day-col { background: #faf8f5; border: 1px solid #ece5db; border-radius: 14px; padding: 10px; min-height: 140px; }
  .day-head { font-size: 12px; font-weight: 700; color: #575049; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #e8e1d7; text-align: center; }
  .slot-card { color: #fff; border-radius: 10px; padding: 10px; margin-bottom: 8px; }
  .slot-top { display: flex; justify-content: space-between; font-family: ui-monospace, monospace; font-size: 11px; font-weight: 700; opacity: 0.95; }
  .slot-title { font-size: 12px; font-weight: 700; margin-top: 4px; line-height: 1.3; }
  .slot-meta { font-size: 10px; opacity: 0.9; margin-top: 2px; }
  .empty-day { font-size: 11px; color: #9c9288; text-align: center; padding: 28px 6px; }
  .foot { margin-top: 26px; padding-top: 14px; border-top: 1px solid #ece5db; display: flex; justify-content: space-between; font-size: 11px; color: #8a7f75; }
  @media (max-width: 720px) { .week { grid-template-columns: 1fr; } .sheet { padding: 20px; } }
  @media print { body { background: #fff; padding: 0; } .sheet { border: none; box-shadow: none; padding: 0; } .print-btn { display: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <div class="brand">Cebu Institute of Technology University · BS Computer Engineering</div>
        <h1>Study Load Slip &amp; Weekly Schedule</h1>
        <div class="sub">1st Semester AY 2026 to 2027 · Generated ${esc(generatedOn)}</div>
      </div>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </div>

    <div class="stats">
      <div class="stat"><div class="stat-label">Enrolled Units</div><div class="stat-val">${totalUnits} / ${totalAvailableUnits}u</div></div>
      <div class="stat"><div class="stat-label">Lec / Lab Split</div><div class="stat-val">${totalLec}L · ${totalLab}LAB</div></div>
      <div class="stat"><div class="stat-label">Weekly Hours</div><div class="stat-val">${weeklyHours} hrs/wk</div></div>
      <div class="stat"><div class="stat-label">Est. Assessment</div><div class="stat-val">&#8369;${estFee.toLocaleString("en-PH")}</div></div>
    </div>

    <h2>Enrolled Courses (${enrolled.length})</h2>
    <table>
      <thead>
        <tr>
          <th>Code</th><th>Sec</th><th>Course Title</th><th>Schedule</th><th>Room</th><th>Instructor</th><th class="right">Units</th>
        </tr>
      </thead>
      <tbody>${rowsHTML}</tbody>
    </table>

    <h2>Weekly Class Schedule</h2>
    <div class="week">${dayColsHTML}</div>

    <div class="foot">
      <span>Status: ${conflicts.length === 0 ? "Zero Schedule Conflicts" : `Conflicts Detected (${conflicts.map((c) => c.pairLabel).join(", ")})`}</span>
      <span>CIT University CPE Course Load Planner</span>
    </div>
  </div>
</body>
</html>`;
}
