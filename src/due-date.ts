/**
 * Pure UTC calendar arithmetic for the Due Date Calculator and IVF Due Date Calculator.
 * Every calculation stays in ISO YYYY-MM-DD strings and UTC midnight timestamps so SSR and
 * client renders match across timezones without daylight-saving drift.
 */

export type DueDateMethod = "lmp" | "conception" | "ivf" | "ultrasound";
export type IvfTransferType = "day-5" | "day-3" | "retrieval" | "day-6";

export const DUE_DATE_METHODS = [
  { id: "lmp" as const, label: "Last period" },
  { id: "conception" as const, label: "Conception" },
  { id: "ivf" as const, label: "IVF transfer" },
  { id: "ultrasound" as const, label: "Ultrasound" },
] as const;

export const IVF_TRANSFER_TYPES = [
  { id: "day-5" as const, label: "5-day blastocyst transfer" },
  { id: "day-3" as const, label: "3-day embryo transfer" },
  { id: "retrieval" as const, label: "Egg retrieval (Day 0)" },
  { id: "day-6" as const, label: "6-day blastocyst transfer" },
] as const;

/** Deterministic defaults so SSR and first client paint match cleanly before local clock sync. */
export const DEFAULT_REFERENCE_DATE = "2026-12-12";
export const DEFAULT_LMP_DATE = "2026-09-05";
export const DEFAULT_CONCEPTION_DATE = "2026-09-19";
export const DEFAULT_IVF_DATE = "2026-09-24";
export const DEFAULT_ULTRASOUND_DATE = "2026-11-14";

export const MIN_CYCLE_DAYS = 20;
export const MAX_CYCLE_DAYS = 45;
export const DEFAULT_CYCLE_DAYS = 28;

const MS_PER_DAY = 86_400_000;
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseIsoDate(iso: string): Date | null {
  const match = ISO_RE.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return date;
}

export function formatIsoDate(date: Date): string {
  const y = String(date.getUTCFullYear()).padStart(4, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function localTodayIso(): string {
  const now = new Date();
  const y = String(now.getFullYear()).padStart(4, "0");
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string | null {
  const date = parseIsoDate(iso);
  if (!date) return null;
  return formatIsoDate(new Date(date.getTime() + Math.round(days) * MS_PER_DAY));
}

export function diffDays(fromIso: string, toIso: string): number | null {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  if (!from || !to) return null;
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}

export function formatLongDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatShortDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatMonthDay(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatShortMonthDay(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function zodiacForDate(iso: string): string {
  const date = parseIsoDate(iso);
  if (!date) return "";
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return "Aries";
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return "Taurus";
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return "Gemini";
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return "Cancer";
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return "Leo";
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return "Virgo";
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return "Libra";
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return "Scorpio";
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return "Sagittarius";
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return "Capricorn";
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return "Aquarius";
  return "Pisces";
}

export type BabySizeGuide = {
  week: number;
  item: string;
  lengthCm: string;
  lengthIn: string;
  detail: string;
};

/** Week-by-week fetal size guide (crown-rump length early, crown-heel from week 20). */
export const BABY_SIZE_BY_WEEK: readonly BabySizeGuide[] = [
  { week: 4, item: "Poppy seed", lengthCm: "0.2 cm", lengthIn: "0.08 in", detail: "Implantation is underway and the tiny embryonic disc is forming." },
  { week: 5, item: "Sesame seed", lengthCm: "0.3 cm", lengthIn: "0.13 in", detail: "The neural tube and early circulatory system begin to take shape." },
  { week: 6, item: "Sweet pea", lengthCm: "0.6 cm", lengthIn: "0.25 in", detail: "Early cardiac activity often becomes visible on a transvaginal scan." },
  { week: 7, item: "Blueberry", lengthCm: "1.3 cm", lengthIn: "0.5 in", detail: "Small buds for arms and legs appear as brain growth accelerates." },
  { week: 8, item: "Raspberry", lengthCm: "1.6 cm", lengthIn: "0.6 in", detail: "Fingers, toes, and eyelids are starting to differentiate." },
  { week: 9, item: "Cherry", lengthCm: "2.3 cm", lengthIn: "0.9 in", detail: "Tiny joints bend and the basic facial structure is forming." },
  { week: 10, item: "Strawberry", lengthCm: "3.1 cm", lengthIn: "1.2 in", detail: "Major organs are in place and shift into a steady growth phase." },
  { week: 11, item: "Lime", lengthCm: "4.1 cm", lengthIn: "1.6 in", detail: "Fingers and toes have separated and subtle stretches begin." },
  { week: 12, item: "Plum", lengthCm: "5.4 cm", lengthIn: "2.1 in", detail: "Reflexes develop and the first-trimester screening window opens." },
  { week: 13, item: "Peach", lengthCm: "7.4 cm", lengthIn: "2.9 in", detail: "The final week of the first trimester; tiny fingerprints are forming." },
  { week: 14, item: "Lemon", lengthCm: "8.7 cm", lengthIn: "3.4 in", detail: "Second trimester begins; facial muscles can already squint and frown." },
  { week: 15, item: "Apple", lengthCm: "10.1 cm", lengthIn: "4.0 in", detail: "Bones continue hardening and the baby senses light through closed lids." },
  { week: 16, item: "Avocado", lengthCm: "11.6 cm", lengthIn: "4.6 in", detail: "Head holds more upright and tiny ear bones begin moving into place." },
  { week: 17, item: "Pear", lengthCm: "13.0 cm", lengthIn: "5.1 in", detail: "Skeleton transitions from soft cartilage toward firmer bone." },
  { week: 18, item: "Bell pepper", lengthCm: "14.2 cm", lengthIn: "5.6 in", detail: "The mid-pregnancy anatomy ultrasound window opens this week." },
  { week: 19, item: "Heirloom tomato", lengthCm: "15.3 cm", lengthIn: "6.0 in", detail: "A protective vernix coating develops over delicate skin." },
  { week: 20, item: "Banana", lengthCm: "25.6 cm", lengthIn: "10.1 in", detail: "Halfway mark reached; length is now measured head to heel." },
  { week: 21, item: "Carrot", lengthCm: "26.7 cm", lengthIn: "10.5 in", detail: "Coordinated kicks and stretches often feel more noticeable now." },
  { week: 22, item: "Papaya", lengthCm: "27.8 cm", lengthIn: "10.9 in", detail: "Eyebrows, lashes, and tiny lips are clearly defined." },
  { week: 23, item: "Grapefruit", lengthCm: "28.9 cm", lengthIn: "11.4 in", detail: "Hearing sharpens, picking up heartbeat and muffled voices." },
  { week: 24, item: "Ear of corn", lengthCm: "30.0 cm", lengthIn: "11.8 in", detail: "Tiny air sacs in the lungs begin producing surfactant." },
  { week: 25, item: "Acorn squash", lengthCm: "34.6 cm", lengthIn: "13.6 in", detail: "Baby fat starts filling out the cheeks and limbs." },
  { week: 26, item: "Scallion bunch", lengthCm: "35.6 cm", lengthIn: "14.0 in", detail: "Eyelids begin parting and regular sleep-wake cycles emerge." },
  { week: 27, item: "Cauliflower", lengthCm: "36.6 cm", lengthIn: "14.4 in", detail: "Final week of the second trimester; brain tissue folds rapidly." },
  { week: 28, item: "Eggplant", lengthCm: "37.6 cm", lengthIn: "14.8 in", detail: "Third trimester begins; baby blinks and enters dreaming sleep stages." },
  { week: 29, item: "Butternut squash", lengthCm: "38.6 cm", lengthIn: "15.2 in", detail: "Muscles and lungs keep maturing as kicks get stronger." },
  { week: 30, item: "Cabbage", lengthCm: "39.9 cm", lengthIn: "15.7 in", detail: "Steady weight gain adds warmth-storing fat layers." },
  { week: 31, item: "Coconut", lengthCm: "41.1 cm", lengthIn: "16.2 in", detail: "All five senses are active and processing signals." },
  { week: 32, item: "Jicama", lengthCm: "42.4 cm", lengthIn: "16.7 in", detail: "Practice breathing motions strengthen the diaphragm." },
  { week: 33, item: "Pineapple", lengthCm: "43.7 cm", lengthIn: "17.2 in", detail: "Skull plates stay soft and flexible ahead of delivery." },
  { week: 34, item: "Cantaloupe", lengthCm: "45.0 cm", lengthIn: "17.7 in", detail: "Central nervous system and lungs keep maturing week by week." },
  { week: 35, item: "Honeydew melon", lengthCm: "46.2 cm", lengthIn: "18.2 in", detail: "Most babies settle into a head-down position around this stage." },
  { week: 36, item: "Romaine lettuce", lengthCm: "47.4 cm", lengthIn: "18.7 in", detail: "Steady weight gain continues, roughly 200 to 250 grams per week." },
  { week: 37, item: "Swiss chard", lengthCm: "48.6 cm", lengthIn: "19.1 in", detail: "Early term begins; organs are nearly ready for life outside the womb." },
  { week: 38, item: "Leek", lengthCm: "49.8 cm", lengthIn: "19.6 in", detail: "Firm grasp reflex develops and fine lanugo hair sheds." },
  { week: 39, item: "Mini watermelon", lengthCm: "50.7 cm", lengthIn: "20.0 in", detail: "Full term reached; brain and lungs add final finishing touches." },
  { week: 40, item: "Small pumpkin", lengthCm: "51.2 cm", lengthIn: "20.2 in", detail: "Estimated due date week. Only about 4% to 5% arrive on the exact date." },
];

export function babySizeForWeek(week: number): BabySizeGuide {
  if (week <= 4) return BABY_SIZE_BY_WEEK[0];
  if (week >= 40) return BABY_SIZE_BY_WEEK[BABY_SIZE_BY_WEEK.length - 1];
  return BABY_SIZE_BY_WEEK.find((entry) => entry.week === week) ?? BABY_SIZE_BY_WEEK[BABY_SIZE_BY_WEEK.length - 1];
}

export type MilestoneItem = {
  label: string;
  weekLabel: string;
  dateIso: string;
  passed: boolean;
};

export type DueDateResult = {
  dueDateIso: string;
  lmpIso: string;
  conceptionIso: string;
  deliveryStartIso: string;
  deliveryEndIso: string;
  zodiac: string;
  status: "before" | "active" | "past";
  daysPregnant: number;
  daysRemaining: number;
  weeks: number;
  days: number;
  trimester: 1 | 2 | 3;
  progressPercent: number;
  babySize: BabySizeGuide;
  milestones: MilestoneItem[];
  methodSummary: string;
};

export function ivfDaysToDueDate(transferType: IvfTransferType): number {
  switch (transferType) {
    case "retrieval":
      return 266;
    case "day-3":
      return 263;
    case "day-5":
    case "day-6":
      return 261;
  }
}

export function ivfEmbryoAgeDays(transferType: IvfTransferType): number {
  switch (transferType) {
    case "retrieval":
      return 0;
    case "day-3":
      return 3;
    case "day-5":
    case "day-6":
      return 5;
  }
}

export type DueDateInput =
  | { method: "lmp"; dateIso: string; cycleDays?: number; referenceDateIso?: string }
  | { method: "conception"; dateIso: string; referenceDateIso?: string }
  | { method: "ivf"; dateIso: string; transferType: IvfTransferType; referenceDateIso?: string }
  | { method: "ultrasound"; dateIso: string; scanWeeks: number; scanDays: number; referenceDateIso?: string };

export function calculateDueDate(input: DueDateInput): DueDateResult | null {
  const referenceIso = input.referenceDateIso ?? DEFAULT_REFERENCE_DATE;
  if (!parseIsoDate(referenceIso) || !parseIsoDate(input.dateIso)) return null;

  let dueDateIso: string | null = null;
  let methodSummary = "";
  let ivfTransferIso: string | null = null;
  let ivfType: IvfTransferType | null = null;

  if (input.method === "lmp") {
    const cycle = Math.max(MIN_CYCLE_DAYS, Math.min(MAX_CYCLE_DAYS, Math.round(input.cycleDays ?? DEFAULT_CYCLE_DAYS)));
    const offset = 280 + (cycle - 28);
    dueDateIso = addDays(input.dateIso, offset);
    methodSummary =
      cycle === 28
        ? "Naegele's rule: 280 days (40 weeks) from the first day of a standard 28-day cycle."
        : `Cycle-adjusted rule: 280 days ${cycle > 28 ? `+ ${cycle - 28}` : `- ${28 - cycle}`} days for a ${cycle}-day cycle.`;
  } else if (input.method === "conception") {
    dueDateIso = addDays(input.dateIso, 266);
    methodSummary = "266 days (38 weeks) from the estimated ovulation or conception date.";
  } else if (input.method === "ivf") {
    const days = ivfDaysToDueDate(input.transferType);
    dueDateIso = addDays(input.dateIso, days);
    ivfTransferIso = input.dateIso;
    ivfType = input.transferType;
    if (input.transferType === "retrieval") {
      methodSummary = "Egg retrieval (Day 0) plus 266 days (38 weeks), matching standard clinical IVF dating.";
    } else if (input.transferType === "day-3") {
      methodSummary = "3-day embryo transfer plus 263 days (266 minus 3 embryo days).";
    } else if (input.transferType === "day-5") {
      methodSummary = "5-day blastocyst transfer plus 261 days (266 minus 5 embryo days).";
    } else {
      methodSummary = "6-day blastocyst transfer plus 261 days (clinics date Day 6 blastocysts like Day 5).";
    }
  } else {
    const scanWeeks = Math.round(input.scanWeeks);
    const scanDays = Math.round(input.scanDays);
    if (scanWeeks < 4 || scanWeeks > 40 || scanDays < 0 || scanDays > 6) return null;
    const totalScanDays = scanWeeks * 7 + scanDays;
    dueDateIso = addDays(input.dateIso, 280 - totalScanDays);
    methodSummary = `Ultrasound dating from ${scanWeeks}w ${scanDays}d on ${formatShortDate(input.dateIso)} to 40w 0d.`;
  }

  if (!dueDateIso) return null;

  const lmpIso = addDays(dueDateIso, -280)!;
  const conceptionIso = addDays(dueDateIso, -266)!;
  const deliveryStartIso = addDays(dueDateIso, -14)!;
  const deliveryEndIso = addDays(dueDateIso, 14)!;
  const daysPregnant = diffDays(lmpIso, referenceIso)!;
  const daysRemaining = diffDays(referenceIso, dueDateIso)!;

  const status: DueDateResult["status"] =
    daysPregnant < 0 ? "before" : daysPregnant <= 294 ? "active" : "past";

  const clampedDays = Math.max(0, Math.min(294, daysPregnant));
  const weeks = Math.floor(clampedDays / 7);
  const days = clampedDays % 7;
  const trimester: 1 | 2 | 3 = weeks < 14 ? 1 : weeks < 28 ? 2 : 3;
  const progressPercent = Math.max(0, Math.min(100, Math.round((clampedDays / 280) * 100)));
  const babySize = babySizeForWeek(weeks);

  const milestoneSpecs: { label: string; weekLabel: string; dateIso: string }[] = ivfTransferIso && ivfType
    ? [
        {
          label: "Beta hCG blood test window",
          weekLabel: ivfType === "day-3" ? "12dpt" : ivfType === "retrieval" ? "14dpo" : "9 to 11dpt",
          dateIso: addDays(ivfTransferIso, ivfType === "day-3" ? 12 : ivfType === "retrieval" ? 14 : 10)!,
        },
        {
          label: "First viability ultrasound",
          weekLabel: "Week 6 to 7",
          dateIso: addDays(lmpIso, 46)!,
        },
        {
          label: "End of 1st trimester",
          weekLabel: "Week 13",
          dateIso: addDays(lmpIso, 97)!,
        },
        {
          label: "Anatomy scan window",
          weekLabel: "Week 20",
          dateIso: addDays(lmpIso, 140)!,
        },
        {
          label: "Start of 3rd trimester",
          weekLabel: "Week 28",
          dateIso: addDays(lmpIso, 196)!,
        },
        {
          label: "Full term reached",
          weekLabel: "Week 39",
          dateIso: addDays(lmpIso, 273)!,
        },
      ]
    : [
        {
          label: "End of 1st trimester",
          weekLabel: "Week 13",
          dateIso: addDays(lmpIso, 97)!,
        },
        {
          label: "Anatomy scan window",
          weekLabel: "Week 18 to 20",
          dateIso: addDays(lmpIso, 140)!,
        },
        {
          label: "Start of 3rd trimester",
          weekLabel: "Week 28",
          dateIso: addDays(lmpIso, 196)!,
        },
        {
          label: "Full term window opens",
          weekLabel: "Week 39",
          dateIso: addDays(lmpIso, 273)!,
        },
      ];

  const milestones: MilestoneItem[] = milestoneSpecs.map((item) => ({
    ...item,
    passed: (diffDays(item.dateIso, referenceIso) ?? -1) >= 0,
  }));

  return {
    dueDateIso,
    lmpIso,
    conceptionIso,
    deliveryStartIso,
    deliveryEndIso,
    zodiac: zodiacForDate(dueDateIso),
    status,
    daysPregnant,
    daysRemaining,
    weeks,
    days,
    trimester,
    progressPercent,
    babySize,
    milestones,
    methodSummary,
  };
}
