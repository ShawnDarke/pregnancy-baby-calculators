/**
 * Baby eye color from the two-gene teaching model.
 *
 * Gene 1 is the real HERC2/OCA2 switch on chromosome 15: a brown version (B) hides a light
 * version (b). Gene 2 is the model's green-over-blue gene, from a 1987 linkage study that placed
 * it on chromosome 19 (Eiberg and Mohr); no gene there was ever identified. In the model, a child
 * with any B has brown eyes (hazel counts as brown here). Without B, any G gives green, and two
 * light copies of both genes give blue.
 *
 * Real eye color depends on many more genes (61 regions in Simcoe et al., Science Advances 2021),
 * so children outside the model happen. Results the model rules out are shown as "rare".
 *
 * Hidden copies: in Sturm et al. (American Journal of Human Genetics 2008), 590 of 751 brown-eyed
 * people carried one blue-linked HERC2 copy and 14 carried two, so a brown-eyed parent passes a
 * light copy (590 / 2 + 14) / 751 = 41% of the time. The sample was over 95% northern European.
 * Gene 2 was never measured, so its unknown copies are an even split.
 */
export type EyeColor = "brown" | "hazel" | "green" | "blue";
export type EyeFamily = "unknown" | "brown" | "green" | "blue";

export const EYE_COLORS: readonly { id: EyeColor; label: string }[] = [
  { id: "brown", label: "Brown" },
  { id: "hazel", label: "Hazel" },
  { id: "green", label: "Green" },
  { id: "blue", label: "Blue or grey" },
];

export const EYE_FAMILY: readonly { id: EyeFamily; label: string }[] = [
  { id: "unknown", label: "Not sure" },
  { id: "brown", label: "Both brown" },
  { id: "green", label: "At least one green" },
  { id: "blue", label: "At least one blue" },
];

export type EyeParent = { color: EyeColor; family: EyeFamily };

/** A brown-eyed parent passes a light gene-1 copy (590 / 2 + 14) / 751 = 0.411 of the time (Sturm et al. 2008), rounded. */
export const BROWN_PASSES_LIGHT = 0.41;
const carrierShare = 2 * BROWN_PASSES_LIGHT * (1 - BROWN_PASSES_LIGHT);
/** The same parent when both of their own parents have brown eyes, by Mendel from the 41% above. */
export const BROWN_BROWN_GRANDPARENTS_PASSES_LIGHT = carrierShare / (carrierShare + (1 - BROWN_PASSES_LIGHT) ** 2) / 2;

/** Chance this parent passes a light copy of gene 1 and a blue copy of gene 2. */
export function lightCopyOdds(parent: EyeParent): { gene1: number; gene2: number } {
  if (parent.color === "blue") return { gene1: 1, gene2: 1 };
  if (parent.color === "green") {
    // Two light gene-1 copies for sure. Gene 2 is green+green or green+blue: a blue-eyed
    // grandparent settles it as green+blue; otherwise green+blue is twice as likely (2 in 3).
    return { gene1: 1, gene2: parent.family === "blue" ? 1 / 2 : 1 / 3 };
  }
  // Brown or hazel. A light-eyed grandparent means this parent carries one light gene-1 copy.
  switch (parent.family) {
    case "blue":
      // Gene 2: one blue copy from the blue-eyed grandparent, the other copy an even split.
      return { gene1: 1 / 2, gene2: 3 / 4 };
    case "green":
      // Gene 2: the green-eyed grandparent passes blue 1 time in 3, the other copy is an even split.
      return { gene1: 1 / 2, gene2: (1 / 3 + 1 / 2) / 2 };
    case "brown":
      // Two brown-eyed grandparents, each passing light 41% of the time: given the parent is brown,
      // they carry a light copy 2(.41)(.59) / (2(.41)(.59) + .59^2) = 58% of the time and pass it 29%.
      return { gene1: BROWN_BROWN_GRANDPARENTS_PASSES_LIGHT, gene2: 1 / 2 };
    default:
      // Unknown family: the hidden-copy rate from Sturm et al. 2008.
      return { gene1: BROWN_PASSES_LIGHT, gene2: 1 / 2 };
  }
}

export type EyeOdds = { brown: number; green: number; blue: number };

export function babyEyeColor(first: EyeParent, second: EyeParent): EyeOdds {
  const a = lightCopyOdds(first);
  const b = lightCopyOdds(second);
  const noBrown = a.gene1 * b.gene1;
  const blueGivenNoBrown = a.gene2 * b.gene2;
  return {
    brown: 1 - noBrown,
    green: noBrown * (1 - blueGivenNoBrown),
    blue: noBrown * blueGivenNoBrown,
  };
}

/** Eye labels: what the two-gene model rules out reads "rare", and a model certainty reads "very likely". */
export function eyeShareLabels(shares: readonly number[]): string[] {
  const labels = percentLabels(shares);
  return shares.map((share, index) => (share === 0 ? "rare" : share === 1 ? "very likely" : labels[index]));
}

/** Whole percentages for display. Anything under 1% reads "under 1%", never 0, because the model is simplified. */
export function percentLabel(share: number): string {
  const value = share * 100;
  if (value < 1) return "under 1%";
  if (value > 99) return "over 99%";
  return `${Math.round(value)}%`;
}

/** Round shares to `step` percent so the rounded values still add up to `total` (largest remainder). */
function apportion(values: readonly number[], step: number, total: number): number[] {
  const units = values.map((value) => value / step);
  const floors = units.map(Math.floor);
  let left = Math.round(total / step) - floors.reduce((sum, value) => sum + value, 0);
  const order = units.map((value, index) => ({ index, rest: value - floors[index] })).sort((x, y) => y.rest - x.rest);
  for (const { index } of order) {
    if (left <= 0) break;
    floors[index] += 1;
    left -= 1;
  }
  return floors.map((value) => value * step);
}

/**
 * Labels for a whole distribution (shares that add up to 1), so the percentages shown add up to
 * 100 instead of 101. Whole percentages first; if that would show two equal shares differently
 * (75 / 12.5 / 12.5 becoming 75 / 13 / 12), one decimal instead. Under 1% and over 99% read as words.
 */
export function percentLabels(shares: readonly number[]): string[] {
  const words = shares.map((share) => (share * 100 < 1 ? "under 1%" : share * 100 > 99 ? "over 99%" : null));
  const counted = shares.map((share, index) => (words[index] ? 0 : share * 100));
  const total = shares.reduce((sum, share, index) => sum + (words[index] ? 0 : share * 100), 0);
  const splitsATie = (rounded: number[]) =>
    counted.some((value, i) => counted.some((other, j) => j > i && Math.abs(value - other) < 1e-9 && rounded[i] !== rounded[j]));
  let rounded = apportion(counted, 1, Math.round(total));
  if (splitsATie(rounded)) rounded = apportion(counted, 0.1, Math.round(total * 10) / 10);
  // A three-way tie cannot add up at any precision. Equal shares then read equal.
  if (splitsATie(rounded)) return shares.map((share) => percentLabel(share));
  return shares.map((_, index) => words[index] ?? `${Number(rounded[index].toFixed(1))}%`);
}
