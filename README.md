# pregnancy-baby-calculators

Zero-dependency, deterministic TypeScript calculators for pregnancy dating, IVF embryo transfers, Chinese Lunar New Year gender chart math, twin odds, mid-parental adult height, and simplified eye/hair genetics teaching models.

Extracted directly from the free browser-only tools at **[BabyMeetsYou Tools](https://babymeetsyou.com/tools)**. Every module uses pure UTC calendar arithmetic or published literature models with explicit clinical boundaries.

## Modules & Live Demos

| Module | What it calculates | Interactive Demo |
|---|---|---|
| `due-date` | LMP (cycle-adjusted Naegele's rule), conception, **IVF Day-3 / Day-5 / Day-6 / egg retrieval**, ultrasound dating, week-by-week fetal size guide, and milestones | [Due Date Calculator](https://babymeetsyou.com/due-date-calculator) / [IVF Due Date](https://babymeetsyou.com/ivf-due-date-calculator) |
| `chinese-gender` | Traditional Qing Dynasty gender chart with exact **1965–2032 Chinese New Year boundaries** for lunar age (*Xu Sui*) and lunar conception month | [Chinese Gender Predictor](https://babymeetsyou.com/chinese-gender-predictor) |
| `twins` | Natural identical + fraternal twin odds by ancestry, maternal age, and maternal family history, plus measured letrozole / clomiphene / IVF rates | [Twin Odds Calculator](https://babymeetsyou.com/chances-of-having-twins-calculator) |
| `eye-color` | Two-gene HERC2/OCA2 teaching model with hidden-carrier priors and grandparent conditioning | [Baby Eye Color Calculator](https://babymeetsyou.com/baby-eye-color-calculator) |
| `hair-color` | Polygenic shade teaching model + UK Biobank MC1R red-hair carrier odds + curl texture blend | [Baby Hair Color Predictor](https://babymeetsyou.com/baby-hair-color-predictor) |
| `height` | Tanner mid-parental target height (`(mother + father ± 13 cm) / 2`) with `±8.5 cm` target band and cm/imperial formatting | [Child Height Predictor](https://babymeetsyou.com/height-predictor) |

## Quick Usage

```ts
import {
  calculateDueDate,
  predictChineseGender,
  babyEyeColor,
  predictAdultHeight,
  twinOdds,
} from "./src/index.ts";

// 1. 5-day IVF blastocyst transfer due date
const ivf = calculateDueDate({
  method: "ivf",
  transferType: "day-5",
  dateIso: "2026-09-24",
  referenceDateIso: "2026-12-25",
});
console.log(ivf?.dueDateIso, ivf?.weeks, ivf?.babySize.item);

// 2. Lunar-accurate Chinese Gender Predictor (handles Jan/Feb birthdays before CNY)
const chart = predictChineseGender({
  motherDobIso: "1995-01-20", // Born before Jan 31, 1995 CNY
  mode: "conception",
  dateIso: "2026-09-19",
});
console.log(chart);

// 3. Eye color teaching model
const eyes = babyEyeColor(
  { color: "brown", family: "blue" },
  { color: "green", family: "unknown" },
);
console.log(eyes);

// 4. Mid-parental adult height (Tanner et al., 1970)
const height = predictAdultHeight(165, 180);
console.log(height.boy, height.girl);

// 5. Twin odds per 1,000 deliveries
const twins = twinOdds({
  region: "europe-americas",
  age: "35-39",
  births: "none",
  treatment: "none",
  motherFamily: true,
  previousTwins: false,
});
console.log(twins.total);
```

## Sources & Scientific Scope

- **Eye color hidden-carrier prior**: Sturm et al., *American Journal of Human Genetics* (2008); polygenic caveat from Simcoe et al., *Science Advances* (2021).
- **Hair shade & MC1R red hair**: Morgan et al., *Nature Communications* (2018); Harding et al., *AJHG* (2000).
- **Mid-parental target height**: Tanner, Goldstein & Whitehouse (1970).
- **Twin rates**: Monden, Pison & Smits, *Human Reproduction* (2021); Esposito et al., *Twin Research and Human Genetics* (2022); Smits & Monden, *PLoS ONE* (2011); Hoekstra et al. (2008); Legro et al., *NEJM* (2014); HFEA (2024).
- **Chinese Gender Chart**: Folklore / entertainment only (population studies show ~50/50 outcomes).

> **Disclaimer**: All functions are educational, informational, or playful estimates. They are not medical advice and do not replace clinical obstetric dating or genetic counseling.

## Run Tests

Requires Node.js `>= 22.6` (native TypeScript execution, zero dependencies to install):

```bash
npm test
```

## License

MIT © [BabyMeetsYou](https://babymeetsyou.com/)
