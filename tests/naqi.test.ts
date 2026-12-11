import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeIndianNaqi,
  computeSubIndex,
  coUgToMg,
  getNaqiCategory,
  getRuleBasedHealthAdvice,
  applyHumidityCorrection,
} from "../src/lib/naqi.ts";

describe("Indian NAQI Math (CPCB Official Breakpoints)", () => {
  it("computes exact boundary values for PM2.5", () => {
    assert.equal(computeIndianNaqi({ pm25_24h: 30, pm10_24h: 40, no2_24h: 20 }).aqi, 50);
    assert.equal(computeIndianNaqi({ pm25_24h: 60, pm10_24h: 40, no2_24h: 20 }).aqi, 100);
    assert.equal(computeIndianNaqi({ pm25_24h: 90, pm10_24h: 40, no2_24h: 20 }).aqi, 200);
    assert.equal(computeIndianNaqi({ pm25_24h: 120, pm10_24h: 40, no2_24h: 20 }).aqi, 300);
    assert.equal(computeIndianNaqi({ pm25_24h: 250, pm10_24h: 40, no2_24h: 20 }).aqi, 400);
  });

  it("golden test: matches CPCB 8-pollutant station calculation & Official label", () => {
    // Realistic Delhi winter CPCB station 24h/8h averages:
    // PM2.5=150 -> sub-index ~323 (Very Poor), PM10=260 -> ~210, NO2=95 -> ~111
    const res = computeIndianNaqi({
      pm25_24h: 150,
      pm10_24h: 260,
      no2_24h: 95,
      o3_8h: 65,
      co_8h_mg: coUgToMg(1800), // 1.8 mg/m3 -> sub-index ~90
      so2_24h: 28,
      nh3_24h: 42,
      pb_24h: 0.2,
      hoursAvailable24h: 22,
      sourceType: "cpcb",
    });
    assert.equal(res.label, "Official CPCB NAQI");
    assert.equal(res.dominantPollutant, "PM2.5");
    assert.equal(res.category, "Very Poor");
    assert.equal(res.validPollutantCount, 8);
    assert.equal(res.isProvisional, false);
    assert.ok(res.aqi >= 320 && res.aqi <= 326);
  });

  it("labels CAMS modelled estimates as NAQI-method estimate (Modelled)", () => {
    const res = computeIndianNaqi({
      pm25_24h: 45,
      pm10_24h: 280,
      no2_24h: 30,
      o3_8h: 60,
      co_8h_mg: coUgToMg(1500),
      so2_24h: 20,
      sourceType: "modelled",
    });
    assert.equal(res.label, "NAQI-method estimate (Modelled)");
    assert.equal(res.dominantPollutant, "PM10");
    assert.equal(res.category, "Poor");
    assert.ok(res.aqi >= 225 && res.aqi <= 235);
  });

  it("converts Open-Meteo CO from µg/m³ to mg/m³ accurately", () => {
    assert.equal(coUgToMg(1000), 1);
    assert.equal(coUgToMg(2500), 2.5);
    assert.equal(coUgToMg(-10), null);
  });

  it("flags provisional when fewer than 3 pollutants or < 16h window", () => {
    const res = computeIndianNaqi({
      pm25_24h: 75,
      pm10_24h: 90,
      hoursAvailable24h: 10,
      sourceType: "cpcb",
    });
    assert.equal(res.isProvisional, true);
    assert.equal(res.label, "Provisional CPCB NAQI");
  });

  it("maps NAQI categories and rule-based health advice deterministically", () => {
    assert.equal(getNaqiCategory(45), "Good");
    assert.equal(getNaqiCategory(95), "Satisfactory");
    assert.equal(getNaqiCategory(180), "Moderately Polluted");
    assert.equal(getNaqiCategory(260), "Poor");
    assert.equal(getNaqiCategory(350), "Very Poor");
    assert.equal(getNaqiCategory(420), "Severe");

    const satAdvice = getRuleBasedHealthAdvice("Satisfactory");
    assert.match(satAdvice.ventilationAdvice, /WHO 24h limit/);
  });

  it("applies US-derived RH correction to low-cost optical sensors and clamps >= 0", () => {
    const highRh = applyHumidityCorrection(100, 90);
    const lowRh = applyHumidityCorrection(100, 30);
    assert.ok(highRh < lowRh);
    assert.equal(applyHumidityCorrection(0, 95), 0);
  });

  it("returns null sub-index for negative or non-finite values", () => {
    assert.equal(computeSubIndex(-5, [{ cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 }]), null);
    assert.equal(computeSubIndex(Number.NaN, [{ cLow: 0, cHigh: 30, iLow: 0, iHigh: 50 }]), null);
  });
});
