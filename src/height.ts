/**
 * Mid-parental target height (Tanner, Goldstein and Whitehouse, 1970).
 * A boy's target is the parents' average plus 6.5 cm, a girl's the average minus 6.5 cm,
 * which is the usual "(mother + father +/- 13 cm) / 2". Tanner estimated that about 94 in 100
 * children (3rd to 97th percentile) finish within 8.5 cm of the target; later sources use wider
 * bands (AAP 10.2 cm, Tanner's 1986 revision 9 to 10 cm). The formula only needs the biological
 * parents' adult heights.
 */
export type HeightUnit = "cm" | "in";

export const CM_PER_INCH = 2.54;
export const SEX_GAP_CM = 13;
export const TARGET_RANGE_CM = 8.5;
export const MIN_ADULT_CM = 120;
export const MAX_ADULT_CM = 230;

export type HeightBand = { midCm: number; lowCm: number; highCm: number };

function band(midCm: number): HeightBand {
  return { midCm, lowCm: midCm - TARGET_RANGE_CM, highCm: midCm + TARGET_RANGE_CM };
}

export function predictAdultHeight(motherCm: number, fatherCm: number): { boy: HeightBand; girl: HeightBand } {
  const sum = motherCm + fatherCm;
  return { boy: band((sum + SEX_GAP_CM) / 2), girl: band((sum - SEX_GAP_CM) / 2) };
}

/** Feet and inches (or centimetres) from the form, or null when it is not a plausible adult height. */
export function heightToCm(input: { unit: HeightUnit; cm?: string; feet?: string; inches?: string }): number | null {
  let cm: number;
  if (input.unit === "cm") {
    cm = Number((input.cm ?? "").trim());
  } else {
    const feet = Number((input.feet ?? "").trim() || "0");
    const inches = Number((input.inches ?? "").trim() || "0");
    if (!Number.isFinite(feet) || !Number.isFinite(inches) || feet < 0 || inches < 0 || inches >= 12) return null;
    cm = (feet * 12 + inches) * CM_PER_INCH;
  }
  if (!Number.isFinite(cm) || cm < MIN_ADULT_CM || cm > MAX_ADULT_CM) return null;
  return cm;
}

export function formatHeight(cm: number, unit: HeightUnit): string {
  if (unit === "cm") return `${Math.round(cm)} cm`;
  const totalInches = Math.round(cm / CM_PER_INCH);
  return `${Math.floor(totalInches / 12)} ft ${totalInches % 12} in`;
}
