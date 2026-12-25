/**
 * Traditional Chinese Gender Predictor (Qing Dynasty chart) with real Chinese Lunar New Year
 * boundary handling for lunar age (Xu Sui). Strictly for entertainment; large population studies
 * show outcomes match a 50/50 coin flip.
 */

import { addDays, parseIsoDate } from "./due-date.ts";

export type ChineseGenderMode = "conception" | "due-date";
export type PredictedGender = "boy" | "girl";

export const CHINESE_GENDER_MODES = [
  { id: "conception" as const, label: "Conception date" },
  { id: "due-date" as const, label: "Due date" },
] as const;

export const DEFAULT_MOTHER_DOB = "1995-06-15";
export const DEFAULT_CHINESE_CONCEPTION_DATE = "2026-09-19";
export const DEFAULT_CHINESE_DUE_DATE = "2027-06-12";

/**
 * Exact Gregorian dates of Chinese New Year (Lunar Month 1, Day 1) from 1965 to 2032.
 * Used to determine the Chinese lunar birth year and conception year accurately, especially
 * for birthdays and conceptions in January and February.
 */
export const LUNAR_NEW_YEAR_DATES: Readonly<Record<number, readonly [number, number]>> = {
  1965: [2, 2],
  1966: [1, 21],
  1967: [2, 9],
  1968: [1, 30],
  1969: [2, 17],
  1970: [2, 6],
  1971: [1, 27],
  1972: [2, 15],
  1973: [2, 3],
  1974: [1, 23],
  1975: [2, 11],
  1976: [1, 31],
  1977: [2, 18],
  1978: [2, 7],
  1979: [1, 28],
  1980: [2, 16],
  1981: [2, 5],
  1982: [1, 25],
  1983: [2, 13],
  1984: [2, 2],
  1985: [2, 20],
  1986: [2, 9],
  1987: [1, 29],
  1988: [2, 17],
  1989: [2, 6],
  1990: [1, 27],
  1991: [2, 15],
  1992: [2, 4],
  1993: [1, 23],
  1994: [2, 10],
  1995: [1, 31],
  1996: [2, 19],
  1997: [2, 7],
  1998: [1, 28],
  1999: [2, 16],
  2000: [2, 5],
  2001: [1, 24],
  2002: [2, 12],
  2003: [2, 1],
  2004: [1, 22],
  2005: [2, 9],
  2006: [1, 29],
  2007: [2, 18],
  2008: [2, 7],
  2009: [1, 26],
  2010: [2, 14],
  2011: [2, 3],
  2012: [1, 23],
  2013: [2, 10],
  2014: [1, 31],
  2015: [2, 19],
  2016: [2, 8],
  2017: [1, 28],
  2018: [2, 16],
  2019: [2, 5],
  2020: [1, 25],
  2021: [2, 12],
  2022: [2, 1],
  2023: [1, 22],
  2024: [2, 10],
  2025: [1, 29],
  2026: [2, 17],
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
};

/**
 * Standard traditional Chinese Gender Chart (Qing Dynasty table).
 * Keys: mother's traditional Chinese lunar age (18 to 45).
 * Values: 12 characters for Lunar Months 1 through 12 ("B" = Boy, "G" = Girl).
 */
export const QING_GENDER_CHART: Readonly<Record<number, string>> = {
  18: "GBGBBBBBBBBB",
  19: "BGBGBBGBBBGG",
  20: "GBBBBBBBBBBB",
  21: "BGGGGGGGGGGG",
  22: "GBBGBGGGBGGG",
  23: "BBGBBGGGBBBB",
  24: "BGBBGBBGGGGG",
  25: "GBBGBGBBBBBB",
  26: "BGBGBGBBGGGG",
  27: "GBBGGGGGBBBB",
  28: "BGBGGGGBBBBB",
  29: "GBBGGGBBBGGG",
  30: "BGGGGGGGGGBB",
  31: "BGBGGGGGGGGB",
  32: "BGBGGGGGGGGB",
  33: "GBGBGGGBGGGB",
  34: "BGBGGGGGGGGB",
  35: "BBGBGGGBGGGB",
  36: "GBBGGGGGGBBB",
  37: "BGBBGBGBGBGB",
  38: "GBGBGBGBGBGB",
  39: "BGBBGBGBGGGB",
  40: "GBGBGBGBGBGB",
  41: "BGBGBGBGBGBG",
  42: "GBGBGBGBGBGB",
  43: "BGBGBGBGBGBG",
  44: "BBGBGBGBGBGB",
  45: "GBGBGBGBGBGB",
};

export const MIN_LUNAR_AGE = 18;
export const MAX_LUNAR_AGE = 45;

export function chineseLunarYear(iso: string): number | null {
  const date = parseIsoDate(iso);
  if (!date) return null;
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  const cny = LUNAR_NEW_YEAR_DATES[y];
  if (!cny) {
    // Fallback for rare out-of-table years using typical Feb 4 boundary
    return m === 1 || (m === 2 && d < 4) ? y - 1 : y;
  }
  const [cnyM, cnyD] = cny;
  return m < cnyM || (m === cnyM && d < cnyD) ? y - 1 : y;
}

/**
 * Computes Chinese Lunar Month (1..12) from a Gregorian ISO date using the Chinese New Year
 * start of that lunar year and the 29.53059-day mean synodic month, capped cleanly to 1..12.
 */
export function chineseLunarMonth(iso: string): number | null {
  const date = parseIsoDate(iso);
  if (!date) return null;
  const lunarYear = chineseLunarYear(iso);
  if (lunarYear === null) return null;
  const cny = LUNAR_NEW_YEAR_DATES[lunarYear] ?? [2, 4];
  const cnyDate = new Date(Date.UTC(lunarYear, cny[0] - 1, cny[1]));
  const diffDays = Math.floor((date.getTime() - cnyDate.getTime()) / 86_400_000);
  const rawMonth = Math.floor(diffDays / 29.53059) + 1;
  return Math.max(1, Math.min(12, rawMonth));
}

export function westernAgeOn(dobIso: string, targetIso: string): number | null {
  const dob = parseIsoDate(dobIso);
  const target = parseIsoDate(targetIso);
  if (!dob || !target) return null;
  let age = target.getUTCFullYear() - dob.getUTCFullYear();
  const mDiff = target.getUTCMonth() - dob.getUTCMonth();
  if (mDiff < 0 || (mDiff === 0 && target.getUTCDate() < dob.getUTCDate())) {
    age -= 1;
  }
  return age;
}

export type ChineseGenderResult = {
  prediction: PredictedGender;
  conceptionIso: string;
  westernAge: number;
  lunarAge: number;
  lunarMonth: number;
  bornBeforeCny: boolean;
  yearRow: readonly PredictedGender[];
  boyMonthsCount: number;
  girlMonthsCount: number;
};

export function predictChineseGender(input: {
  motherDobIso: string;
  mode: ChineseGenderMode;
  dateIso: string;
}): ChineseGenderResult | { error: string } {
  const dob = parseIsoDate(input.motherDobIso);
  const rawDate = parseIsoDate(input.dateIso);
  if (!dob || !rawDate) {
    return { error: "Enter valid calendar dates for both fields to read the chart." };
  }

  const conceptionIso = input.mode === "due-date" ? addDays(input.dateIso, -266)! : input.dateIso;
  const westernAge = westernAgeOn(input.motherDobIso, conceptionIso);
  const birthLunarYear = chineseLunarYear(input.motherDobIso);
  const conceptionLunarYear = chineseLunarYear(conceptionIso);
  const lunarMonth = chineseLunarMonth(conceptionIso);

  if (westernAge === null || birthLunarYear === null || conceptionLunarYear === null || lunarMonth === null) {
    return { error: "Enter valid calendar dates for both fields to read the chart." };
  }

  // Traditional Xu Sui lunar age = (conception lunar year - birth lunar year) + 1
  const lunarAge = conceptionLunarYear - birthLunarYear + 1;

  if (lunarAge < MIN_LUNAR_AGE || lunarAge > MAX_LUNAR_AGE) {
    return {
      error: `The traditional Qing chart covers Chinese lunar ages ${MIN_LUNAR_AGE} to ${MAX_LUNAR_AGE} (your inputs compute lunar age ${lunarAge}).`,
    };
  }

  const rowString = QING_GENDER_CHART[lunarAge];
  if (!rowString) {
    return { error: `No chart row available for lunar age ${lunarAge}.` };
  }

  const yearRow: PredictedGender[] = [...rowString].map((ch) => (ch === "B" ? "boy" : "girl"));
  const prediction = yearRow[lunarMonth - 1];
  const boyMonthsCount = yearRow.filter((g) => g === "boy").length;
  const girlMonthsCount = 12 - boyMonthsCount;
  const bornBeforeCny = birthLunarYear < dob.getUTCFullYear();

  return {
    prediction,
    conceptionIso,
    westernAge,
    lunarAge,
    lunarMonth,
    bornBeforeCny,
    yearRow,
    boyMonthsCount,
    girlMonthsCount,
  };
}
