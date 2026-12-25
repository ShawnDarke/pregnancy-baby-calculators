/**
 * Baby hair color and texture from three teaching models.
 *
 * Darkness: hair darkness depends on many genes; UK Biobank found more than 200 variants linked
 * to blonde hair alone (Morgan et al., Nature Communications 2018). We use a teaching
 * simplification of that: each shade stands for a number of "dark" copies out of four (blonde 0
 * up to black 4), each parent passes about half, and the child's count sets the shade.
 *
 * Red: red hair mostly comes from two copies of a switched-off MC1R gene, one from each parent.
 * In UK Biobank 92% of red-haired adults carried two MC1R variants and 6.3% one, so a red-haired
 * parent passes a variant about 95% of the time. For a parent without red hair we start from the
 * 4.6% of white British adults who reported red hair (Morgan 2018); Hardy-Weinberg then gives
 * about a 1 in 6 chance of passing the variant. A parent whose own mother or father has red hair
 * almost certainly carries one copy and passes it about half the time. These red figures only
 * make sense for families with European ancestry: red-hair variants are rare in Africa and East
 * Asia (Harding et al., American Journal of Human Genetics 2000).
 *
 * Texture: a teaching model where curly and straight blend into wavy. Real texture depends on
 * many genes (MedlinePlus Genetics), so treat it as a rough guide.
 *
 * Baby hair often lightens or darkens over the first years, so this is about the hair a child is
 * likely to grow into. Real families do not always follow these models.
 */
export type HairShade = "black" | "dark-brown" | "brown" | "light-brown" | "blonde" | "red";
export type HairTexture = "straight" | "wavy" | "curly";

export const HAIR_SHADES: readonly { id: HairShade; label: string; dark: number }[] = [
  { id: "black", label: "Black", dark: 4 },
  { id: "dark-brown", label: "Dark brown", dark: 3 },
  { id: "brown", label: "Brown", dark: 2 },
  { id: "light-brown", label: "Light brown or dark blonde", dark: 1 },
  { id: "blonde", label: "Blonde", dark: 0 },
  // Red hides the darkness underneath. We count it as light.
  { id: "red", label: "Red or auburn", dark: 1 },
];

export const HAIR_TEXTURES: readonly { id: HairTexture; label: string }[] = [
  { id: "straight", label: "Straight" },
  { id: "wavy", label: "Wavy" },
  { id: "curly", label: "Curly" },
];

/** Share of white British adults who reported red hair before greying: 4.6% (UK Biobank, Morgan et al. 2018). */
export const RED_SHARE = 0.046;
const RED_ALLELE = Math.sqrt(RED_SHARE);
/** Chance a parent without red hair passes the red variant, from Hardy-Weinberg at 4.6% red: about 1 in 6. */
export const NON_RED_PASSES_RED = (RED_ALLELE * (1 - RED_ALLELE)) / (1 - RED_SHARE);
/** 92% of red-haired adults carry two MC1R variants and 6.3% one (Morgan 2018): 0.92 + 0.063 / 2, rounded. */
export const RED_PARENT_PASSES_RED = 0.95;
/** A parent whose own mother or father has red hair almost surely carries one copy, and passes it half the time. */
export const RED_FAMILY_PASSES_RED = 1 / 2;

export type HairParent = { shade: HairShade; texture: HairTexture; redInFamily: boolean };

function darkCopies(shade: HairShade): number {
  return HAIR_SHADES.find((item) => item.id === shade)?.dark ?? 2;
}

/** Distribution of dark copies (0, 1 or 2) one parent passes on. */
function gamete(dark: number): number[] {
  const p = dark / 4;
  return [(1 - p) * (1 - p), 2 * p * (1 - p), p * p];
}

function passesRed(parent: HairParent): number {
  if (parent.shade === "red") return RED_PARENT_PASSES_RED;
  return parent.redInFamily ? RED_FAMILY_PASSES_RED : NON_RED_PASSES_RED;
}

const SHADE_BY_COUNT: HairShade[] = ["blonde", "light-brown", "brown", "dark-brown", "black"];

export type HairOdds = {
  shades: { id: HairShade; share: number }[];
  textures: { id: HairTexture; share: number }[];
};

export function babyHair(first: HairParent, second: HairParent): HairOdds {
  const a = gamete(darkCopies(first.shade));
  const b = gamete(darkCopies(second.shade));
  const counts = [0, 0, 0, 0, 0];
  a.forEach((pa, i) => b.forEach((pb, j) => (counts[i + j] += pa * pb)));
  const red = passesRed(first) * passesRed(second);
  const shades = [
    { id: "red" as HairShade, share: red },
    ...SHADE_BY_COUNT.map((id, index) => ({ id, share: counts[index] * (1 - red) })),
  ].sort((x, y) => y.share - x.share);
  return { shades, textures: babyTexture(first.texture, second.texture) };
}

const TEXTURE_COPIES: Record<HairTexture, number> = { straight: 0, wavy: 1, curly: 2 };

/** Teaching model: curly is two curl copies, wavy one, straight none. Each parent passes one copy. */
export function babyTexture(first: HairTexture, second: HairTexture): { id: HairTexture; share: number }[] {
  const pa = TEXTURE_COPIES[first] / 2;
  const pb = TEXTURE_COPIES[second] / 2;
  const curly = pa * pb;
  const straight = (1 - pa) * (1 - pb);
  return [
    { id: "straight" as HairTexture, share: straight },
    { id: "wavy" as HairTexture, share: 1 - curly - straight },
    { id: "curly" as HairTexture, share: curly },
  ];
}

export function shadeLabel(id: HairShade): string {
  return HAIR_SHADES.find((item) => item.id === id)?.label ?? id;
}
