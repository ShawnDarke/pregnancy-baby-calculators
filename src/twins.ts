/**
 * Chances of twins for one pregnancy, as rough rates per 1,000 deliveries.
 *
 * Identical (monozygotic) twins come from one egg that splits. Their rate is about 4 per 1,000
 * deliveries everywhere (Monden, Pison and Smits, Human Reproduction 2021). Fraternal (dizygotic)
 * twins come from two eggs released in one cycle. That rate varies by ancestry, rises with the
 * mother's age, and runs in the mother's family (Hoekstra et al., Human Reproduction Update 2008).
 *
 * Every number below is taken or rounded from a named source; the page copy cites each one.
 * Fertility treatment is not stacked on the natural model: it replaces it with the rate measured
 * for that treatment. This is a plain estimate, not a medical prediction.
 */
export const IDENTICAL_PER_1000 = 4;

/**
 * Upper bound for the fraternal rate. The highest population twinning rates on record, Yoruba
 * women in Nigeria, were 33 to 66.5 per 1,000 (Nylander, via Hoekstra et al. 2008).
 */
export const FRATERNAL_CAP_PER_1000 = 60;

/**
 * Natural fraternal baselines per 1,000 deliveries. Totals with the identical rate: 7 and 8 sit
 * inside the 6 to 9 per 1,000 Smits and Monden (PLoS ONE 2011) report for South and East Asia and
 * Latin America; 12 matches the 12.5 per 1,000 natural deliveries in Lombardy, 2007 to 2017
 * (Esposito et al., Twin Research and Human Genetics 2022); 20 sits above the 18 per 1,000 they
 * report for most of Central Africa.
 */
export const TWIN_REGIONS = [
  { id: "east-asia", label: "East Asian", fraternal: 3 },
  { id: "south-asia-latam", label: "South Asian or Latin American", fraternal: 4 },
  { id: "europe-americas", label: "European, North American or mixed", fraternal: 8 },
  { id: "africa", label: "Sub-Saharan African", fraternal: 16 },
] as const;

/**
 * Each age group's natural fraternal rate divided by the all-ages rate, Lombardy 2015 to 2017
 * (Esposito et al. 2022, Table 1: 5.0, 8.0, 9.4 and 10.0 per 1,000 against 7.75), rounded.
 */
export const TWIN_AGES = [
  { id: "under-30", label: "Under 30", factor: 0.65 },
  { id: "30-34", label: "30 to 34", factor: 1 },
  { id: "35-39", label: "35 to 39", factor: 1.2 },
  { id: "40-plus", label: "40 or older", factor: 1.3 },
] as const;

/**
 * Births before this pregnancy. Shown, not applied: older studies found more twins with each
 * birth, the Lombardy study found no clear difference overall, and its authors call the evidence
 * dated and controversial.
 */
export const TWIN_BIRTHS = [
  { id: "none", label: "None, this would be the first" },
  { id: "one", label: "One" },
  { id: "two-plus", label: "Two or more" },
] as const;

/** Twins per 1,000, measured for each treatment. These replace the natural estimate. */
export const TWIN_TREATMENTS = [
  { id: "none", label: "No fertility treatment", rate: 0, measured: "" },
  {
    id: "letrozole",
    label: "Ovulation tablets: letrozole",
    rate: 34,
    measured: "of pregnancies on letrozole were twins in a trial of women with PCOS (Legro et al. 2014)",
  },
  {
    id: "clomiphene",
    label: "Ovulation tablets: clomiphene",
    rate: 74,
    measured: "of pregnancies on clomiphene were twins in a trial of women with PCOS (Legro et al. 2014)",
  },
  {
    id: "ivf",
    label: "IVF",
    rate: 32,
    measured: "of IVF births in the UK in 2024 were twins or more (HFEA, preliminary)",
  },
] as const;

/** A mother who is a fraternal twin, or whose mother or sister had fraternal twins: 1.7x to 2.5x in family studies. */
export const MOTHER_FAMILY_FACTOR = 2;
/** Published estimates for a repeat set run from about 2x to 4x (Blickstein and Borenstein 1989). We use the low end. */
export const PREVIOUS_TWINS_FACTOR = 2;

export type TwinRegionId = (typeof TWIN_REGIONS)[number]["id"];
export type TwinAgeId = (typeof TWIN_AGES)[number]["id"];
export type TwinBirthsId = (typeof TWIN_BIRTHS)[number]["id"];
export type TwinTreatmentId = (typeof TWIN_TREATMENTS)[number]["id"];

export type TwinInput = {
  region: TwinRegionId;
  age: TwinAgeId;
  births: TwinBirthsId;
  treatment: TwinTreatmentId;
  motherFamily: boolean;
  previousTwins: boolean;
};

export type TwinOdds = {
  /** Null when a treatment rate replaces the model: the sources do not split it by type. */
  identical: number | null;
  fraternal: number | null;
  total: number;
  /** Natural identical plus fraternal for the ancestry alone, for comparison. */
  baselineTotal: number;
  factors: string[];
  /** The measured treatment sentence when a treatment is chosen, otherwise null. */
  measured: string | null;
};

const times = "×";

export function twinOdds(input: TwinInput): TwinOdds {
  const region = TWIN_REGIONS.find((item) => item.id === input.region) ?? TWIN_REGIONS[2];
  const baselineTotal = IDENTICAL_PER_1000 + region.fraternal;
  const treatment = TWIN_TREATMENTS.find((item) => item.id === input.treatment) ?? TWIN_TREATMENTS[0];
  if (treatment.id !== "none") {
    return {
      identical: null,
      fraternal: null,
      total: treatment.rate,
      baselineTotal,
      factors: [
        `Measured treatment rate: ${treatment.rate / 10}%`,
        "Ancestry, age and family history are not added on top of a treatment rate",
      ],
      measured: treatment.measured,
    };
  }
  const age = TWIN_AGES.find((item) => item.id === input.age) ?? TWIN_AGES[1];
  const births = TWIN_BIRTHS.find((item) => item.id === input.births) ?? TWIN_BIRTHS[0];
  const factors = [
    `${region.label} baseline: ${region.fraternal} fraternal per 1,000`,
    `Age ${age.label.toLowerCase()}: ${times}${age.factor}`,
  ];
  let fraternal = region.fraternal * age.factor;
  if (input.motherFamily) {
    fraternal *= MOTHER_FAMILY_FACTOR;
    factors.push(`Fraternal twins on the mother's side: ${times}${MOTHER_FAMILY_FACTOR}`);
  }
  if (input.previousTwins) {
    fraternal *= PREVIOUS_TWINS_FACTOR;
    factors.push(`Fraternal twins before: ${times}${PREVIOUS_TWINS_FACTOR}`);
  }
  factors.push(
    births.id === "none"
      ? "First birth: no change, studies disagree"
      : `Births before (${births.label.toLowerCase()}): no change, studies disagree`,
  );
  fraternal = Math.min(fraternal, FRATERNAL_CAP_PER_1000);
  return {
    identical: IDENTICAL_PER_1000,
    fraternal,
    total: IDENTICAL_PER_1000 + fraternal,
    baselineTotal,
    factors,
    measured: null,
  };
}

/** Shown under the result so the reader can check where the rates come from. */
export const TWIN_SOURCES =
  "Rates from Esposito et al. 2022, Smits and Monden 2011, Hoekstra et al. 2008 and Blickstein and Borenstein 1989.";
export const TWIN_TREATMENT_SOURCES: Record<Exclude<TwinTreatmentId, "none">, string> = {
  letrozole: "Rate from Legro et al., New England Journal of Medicine 2014.",
  clomiphene: "Rate from Legro et al., New England Journal of Medicine 2014.",
  ivf: "Rate from HFEA, Fertility treatment 2024: trends and figures.",
};

/** "1 in 83" from a rate per 1,000. */
export function oneIn(perThousand: number): string {
  return `1 in ${Math.max(1, Math.round(1000 / perThousand))}`;
}

export function asPercent(perThousand: number): string {
  const value = perThousand / 10;
  return `${value < 1 ? value.toFixed(1) : value.toFixed(1).replace(/\.0$/, "")}%`;
}
