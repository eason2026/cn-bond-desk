(() => {
  "use strict";

  const curveNodes = ["1Y", "5Y", "10Y"];
  const bondCurveWeights = Object.freeze({
    ibGov: Object.freeze({ "10Y": 1 }),
    ibPolicy: Object.freeze({ "5Y": 1 }),
    shGov: Object.freeze({ "1Y": 0.5, "5Y": 0.5 })
  });

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function normalizeEvent(event = {}) {
    const broadShock = Number(event.bp) || 0;
    const suppliedCurve = event.curveShiftBp || {};
    const curveShiftBp = Object.fromEntries(curveNodes.map(node => [
      node,
      Number(suppliedCurve[node] ?? broadShock)
    ]));
    const legacyCreditShift = (Number(event.creditBp) || 0) + (Number(event.issuerBp) || 0);
    const creditStressDeltaBp = Number(event.creditStressDeltaBp ?? legacyCreditShift);
    const fundingShiftBp = Number(event.fundingShiftBp ?? curveShiftBp["1Y"]);
    const flowBias = Number(event.flowBias ?? (curveShiftBp["10Y"] < 0 ? 1 : curveShiftBp["10Y"] > 0 ? -1 : 0));

    return { ...event, curveShiftBp, creditStressDeltaBp, fundingShiftBp, flowBias };
  }

  function weightedShockBp(weights, curveShiftBp) {
    return Object.entries(weights).reduce((sum, [node, weight]) => sum + (curveShiftBp[node] || 0) * weight, 0);
  }

  function priceImpactCurrency(face, clean, duration, shockBp) {
    return face * clean / 100 * (-duration * shockBp / 10000);
  }

  function applyPulse(state, event) {
    const pulse = normalizeEvent(event);
    state.curve = state.curve || { "1Y": 1.472, "5Y": 1.776, "10Y": 1.842 };
    state.lastShift = pulse.curveShiftBp["10Y"];
    state.lastCreditShift = pulse.creditStressDeltaBp;
    state.lastFlowBias = pulse.flowBias;
    state.creditStressBp = clamp((state.creditStressBp || 0) + pulse.creditStressDeltaBp, -50, 300);
    state.dr007 = Number((state.dr007 + pulse.fundingShiftBp * 0.004).toFixed(3));

    for (const node of curveNodes) {
      state.curve[node] = Number((state.curve[node] + pulse.curveShiftBp[node] * 0.01).toFixed(3));
    }

    for (const [key, bond] of Object.entries(state.bonds)) {
      const weights = bondCurveWeights[key] || { "10Y": 1 };
      const shockBp = weightedShockBp(weights, pulse.curveShiftBp);
      bond.yield = Number((bond.yield + shockBp * 0.01).toFixed(3));
      bond.clean = Number((bond.clean * (1 - bond.duration * shockBp / 10000)).toFixed(3));
    }

    return pulse;
  }

  function fillProbabilityAdjustment(orderSide, flowBias) {
    if (!flowBias) return 0;
    const matchingFlow = (orderSide === "buy" && flowBias < 0) || (orderSide === "sell" && flowBias > 0);
    return matchingFlow ? 0.16 : -0.08;
  }

  window.CnBondMarket = Object.freeze({ normalizeEvent, applyPulse, fillProbabilityAdjustment, priceImpactCurrency });
})();
