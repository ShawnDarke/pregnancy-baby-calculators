import assert from "node:assert/strict";
import test from "node:test";
import {
  babyEyeColor,
  babyHair,
  calculateDueDate,
  predictAdultHeight,
  predictChineseGender,
  twinOdds,
} from "../src/index.ts";

test("calculateDueDate computes LMP 28-day cycle and 5-day IVF blastocyst accurately", () => {
  const lmp = calculateDueDate({
    method: "lmp",
    dateIso: "2026-09-05",
    cycleDays: 28,
    referenceDateIso: "2026-12-25",
  });
  assert.ok(lmp);
  assert.equal(lmp.dueDateIso, "2027-06-12");
  assert.equal(lmp.status, "active");

  const ivf5 = calculateDueDate({
    method: "ivf",
    transferType: "day-5",
    dateIso: "2026-09-24",
    referenceDateIso: "2026-12-25",
  });
  assert.ok(ivf5);
  assert.equal(ivf5.dueDateIso, "2027-06-12");
});

test("predictChineseGender handles pre-CNY January birthdays correctly", () => {
  const preCny = predictChineseGender({
    motherDobIso: "1995-01-20", // Before 1995-01-31 Chinese New Year
    mode: "conception",
    dateIso: "2026-09-19",
  });
  assert.ok(!("error" in preCny));
  assert.equal(preCny.bornBeforeCny, true);
  assert.equal(preCny.lunarAge, 33);
  assert.ok(preCny.prediction === "boy" || preCny.prediction === "girl");
});

test("babyEyeColor returns normalized probabilities summing to 1", () => {
  const res = babyEyeColor(
    { color: "brown", family: "blue" },
    { color: "green", family: "unknown" },
  );
  const sum = res.brown + res.green + res.blue;
  assert.ok(Math.abs(sum - 1) < 1e-9);
  assert.equal(res.brown, 0.5);
});

test("babyHair returns normalized shade and texture distributions", () => {
  const res = babyHair(
    { shade: "brown", texture: "wavy", redInFamily: false },
    { shade: "blonde", texture: "curly", redInFamily: true },
  );
  const shadeSum = res.shades.reduce((acc, item) => acc + item.share, 0);
  const texSum = res.textures.reduce((acc, item) => acc + item.share, 0);
  assert.ok(Math.abs(shadeSum - 1) < 1e-9);
  assert.ok(Math.abs(texSum - 1) < 1e-9);
});

test("predictAdultHeight applies Tanner mid-parental formula", () => {
  const res = predictAdultHeight(165, 180);
  assert.equal(res.boy.midCm, 179);
  assert.equal(res.girl.midCm, 166);
  assert.equal(res.boy.lowCm, 170.5);
  assert.equal(res.boy.highCm, 187.5);
});

test("twinOdds applies maternal family multiplier and replaces model on IVF", () => {
  const natural = twinOdds({
    region: "europe-americas",
    age: "30-34",
    births: "none",
    treatment: "none",
    motherFamily: true,
    previousTwins: false,
  });
  assert.equal(natural.identical, 4);
  assert.equal(natural.fraternal, 16);
  assert.equal(natural.total, 20);

  const ivf = twinOdds({
    region: "europe-americas",
    age: "30-34",
    births: "none",
    treatment: "ivf",
    motherFamily: true,
    previousTwins: false,
  });
  assert.equal(ivf.total, 32);
  assert.equal(ivf.identical, null);
});
