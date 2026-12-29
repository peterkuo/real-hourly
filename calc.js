'use strict';

// Single-source-of-truth adapter for Real Hourly (True Effective Hourly Wage & Exact Reverse Target Gross Solver),
// delegating 100% of arithmetic, rounding, and 168-hour physical week guards to calculator-kit + descriptor.
const RealHourlyCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);

const CALC_META = Object.freeze({
  id: DESCRIPTOR.id,
  ruleSetId: DESCRIPTOR.ruleSets[0].id,
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  authority: DESCRIPTOR.LAW_META.authority
});

const CURRENCY_OPTIONS = Object.freeze(['$', '€', '£', '¥', 'NT$', '₩', '₹', '']);
const PAY_PERIOD_OPTIONS = Object.freeze(['monthly', 'annual', 'weekly']);
const MAX_WEEKLY_TOTAL_MINS_TENTHS = 100800; // 168.0 physical hours/week * 600 tenths-of-minute/hour

const PRESET_SCENARIOS = Object.freeze({
  hybrid: Object.freeze({
    payPeriod: 'monthly',
    grossPay: 4500,
    taxRatePct: 18,
    paidHoursPerWeek: 40,
    workWeeksPerYear: 48,
    commuteMinsPerDay: 70,
    commuteDaysPerWeek: 4,
    unpaidExtraHoursPerWeek: 4.5,
    monthlyWorkExpenses: 380,
    targetRealHourly: 25
  }),
  onsite: Object.freeze({
    payPeriod: 'monthly',
    grossPay: 5200,
    taxRatePct: 22,
    paidHoursPerWeek: 40,
    workWeeksPerYear: 49,
    commuteMinsPerDay: 110,
    commuteDaysPerWeek: 5,
    unpaidExtraHoursPerWeek: 6,
    monthlyWorkExpenses: 620,
    targetRealHourly: 28
  }),
  remote: Object.freeze({
    payPeriod: 'monthly',
    grossPay: 4500,
    taxRatePct: 18,
    paidHoursPerWeek: 40,
    workWeeksPerYear: 48,
    commuteMinsPerDay: 0,
    commuteDaysPerWeek: 0,
    unpaidExtraHoursPerWeek: 2,
    monthlyWorkExpenses: 90,
    targetRealHourly: 25
  }),
  freelance: Object.freeze({
    payPeriod: 'weekly',
    grossPay: 1200,
    taxRatePct: 15,
    paidHoursPerWeek: 35,
    workWeeksPerYear: 46,
    commuteMinsPerDay: 90,
    commuteDaysPerWeek: 6,
    unpaidExtraHoursPerWeek: 11,
    monthlyWorkExpenses: 950,
    targetRealHourly: 20
  })
});

function normalizeAsciiDigits(str) {
  return str.replace(/[０-９]/g, c => String(c.charCodeAt(0) - 65296));
}

function formatTenthsCanonical(n) {
  const scaled = Math.round(Number(n) * 10);
  if (scaled % 10 === 0) return String(scaled / 10);
  const neg = scaled < 0 ? '-' : '';
  const abs = Math.abs(scaled);
  return `${neg}${Math.floor(abs / 10)}.${abs % 10}`;
}

function parseIntegerStrict(raw, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw) || raw < min || raw > max) return { ok: false, value: null };
    return { ok: true, value: raw };
  }
  if (typeof raw !== 'string') return { ok: false, value: null };
  const s = normalizeAsciiDigits(raw.trim());
  if (!/^[0-9]+$/.test(s)) return { ok: false, value: null };
  const n = Number(s);
  if (!Number.isSafeInteger(n) || n < min || n > max) return { ok: false, value: null };
  return { ok: true, value: n };
}

function parseTenthsStrict(raw, { min = 0, max = 120 } = {}) {
  const minTenths = Math.round(min * 10);
  const maxTenths = Math.round(max * 10);
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return { ok: false, value: null };
    if (!/^\d+(?:\.\d)?$/.test(String(raw))) return { ok: false, value: null };
    const tenths = Math.round(raw * 10);
    if (tenths < minTenths || tenths > maxTenths) return { ok: false, value: null };
    return { ok: true, value: tenths / 10 };
  }
  if (typeof raw !== 'string') return { ok: false, value: null };
  const s = normalizeAsciiDigits(raw.trim());
  const m = /^([0-9]+)(?:[.,]([0-9]))?$/.exec(s);
  if (!m) return { ok: false, value: null };
  const whole = Number(m[1]);
  const frac = m[2] ? Number(m[2]) : 0;
  if (!Number.isSafeInteger(whole)) return { ok: false, value: null };
  const tenths = whole * 10 + frac;
  if (!Number.isSafeInteger(tenths) || tenths < minTenths || tenths > maxTenths) {
    return { ok: false, value: null };
  }
  return { ok: true, value: tenths / 10 };
}

const FIELD_RULES = Object.freeze([
  ['grossPay', 'int', 0, 50000000],
  ['taxRatePct', 'tenths', 0, 80],
  ['paidHoursPerWeek', 'tenths', 1, 120],
  ['workWeeksPerYear', 'tenths', 1, 52],
  ['commuteMinsPerDay', 'int', 0, 480],
  ['commuteDaysPerWeek', 'tenths', 0, 7],
  ['unpaidExtraHoursPerWeek', 'tenths', 0, 80],
  ['monthlyWorkExpenses', 'int', 0, 5000000],
  ['targetRealHourly', 'int', 0, 100000]
]);

function computeWeeklyCommittedMinsTenths(c) {
  const paidTenths = Math.round(c.paidHoursPerWeek * 10);
  const commuteDaysTenths = Math.round(c.commuteDaysPerWeek * 10);
  const extraTenths = Math.round(c.unpaidExtraHoursPerWeek * 10);
  return paidTenths * 60 + c.commuteMinsPerDay * commuteDaysTenths + extraTenths * 60;
}

function normalizeStateRuntime(raw = {}) {
  const def = PRESET_SCENARIOS.hybrid;
  const pickInt = (v, d) => (typeof v === 'number' && Number.isSafeInteger(v) ? v : d);
  const pickNum = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const payPeriod = PAY_PERIOD_OPTIONS.includes(raw.payPeriod) ? raw.payPeriod : def.payPeriod;
  const currencySymbol = CURRENCY_OPTIONS.includes(raw.currencySymbol) ? raw.currencySymbol : '$';

  return {
    payPeriod,
    currencySymbol,
    grossPay: pickInt(raw.grossPay, def.grossPay),
    taxRatePct: pickNum(raw.taxRatePct, def.taxRatePct),
    paidHoursPerWeek: pickNum(raw.paidHoursPerWeek, def.paidHoursPerWeek),
    workWeeksPerYear: pickNum(raw.workWeeksPerYear, def.workWeeksPerYear),
    commuteMinsPerDay: pickInt(raw.commuteMinsPerDay, def.commuteMinsPerDay),
    commuteDaysPerWeek: pickNum(raw.commuteDaysPerWeek, def.commuteDaysPerWeek),
    unpaidExtraHoursPerWeek: pickNum(raw.unpaidExtraHoursPerWeek, def.unpaidExtraHoursPerWeek),
    monthlyWorkExpenses: pickInt(raw.monthlyWorkExpenses, def.monthlyWorkExpenses),
    targetRealHourly: pickInt(raw.targetRealHourly, def.targetRealHourly)
  };
}

function validateRawCandidate(raw = {}) {
  const def = PRESET_SCENARIOS.hybrid;
  const payPeriod = raw.payPeriod === undefined ? def.payPeriod : String(raw.payPeriod);
  if (!PAY_PERIOD_OPTIONS.includes(payPeriod)) {
    return { ok: false, error: 'payPeriod', reason: 'invalid-enum', rawValue: raw.payPeriod, parsed: null };
  }
  const currencySymbol = raw.currencySymbol === undefined ? '$' : String(raw.currencySymbol);
  if (!CURRENCY_OPTIONS.includes(currencySymbol)) {
    return { ok: false, error: 'currencySymbol', reason: 'invalid-currency', rawValue: raw.currencySymbol, parsed: null };
  }

  const parsed = { payPeriod, currencySymbol };
  for (const [field, kind, min, max] of FIELD_RULES) {
    const rawVal = Object.hasOwn(raw, field) && raw[field] !== undefined ? raw[field] : def[field];
    const p = kind === 'int'
      ? parseIntegerStrict(rawVal, { min, max })
      : parseTenthsStrict(rawVal, { min, max });
    if (!p.ok) {
      return { ok: false, error: field, reason: 'field-range-or-format', rawValue: rawVal, parsed: null };
    }
    parsed[field] = p.value;
  }

  const weeklyMinsTenths = computeWeeklyCommittedMinsTenths(parsed);
  if (weeklyMinsTenths < 600 || weeklyMinsTenths > MAX_WEEKLY_TOTAL_MINS_TENTHS) {
    return {
      ok: false,
      error: 'unpaidExtraHoursPerWeek',
      reason: 'exceeds-168h-physical-week',
      rawValue: raw.unpaidExtraHoursPerWeek,
      parsed: null
    };
  }

  return { ok: true, error: null, reason: null, rawValue: null, parsed };
}

function isValidCrossFieldConfig(raw = {}) {
  return validateRawCandidate(raw).ok;
}

function evaluateStrictRaw(raw = {}, options = {}) {
  const check = validateRawCandidate(raw);
  if (!check.ok) {
    return {
      ok: false,
      error: check.error,
      reason: check.reason,
      rawValue: check.rawValue,
      config: raw
    };
  }
  const c = check.parsed;
  const now = options.now instanceof Date ? options.now : new Date();
  const evalRes = kitEngine.evaluate({
    payPeriod: c.payPeriod,
    grossPay: String(c.grossPay),
    taxRatePct: formatTenthsCanonical(c.taxRatePct),
    paidHoursPerWeek: formatTenthsCanonical(c.paidHoursPerWeek),
    workWeeksPerYear: formatTenthsCanonical(c.workWeeksPerYear),
    commuteMinsPerDay: String(c.commuteMinsPerDay),
    commuteDaysPerWeek: formatTenthsCanonical(c.commuteDaysPerWeek),
    unpaidExtraHoursPerWeek: formatTenthsCanonical(c.unpaidExtraHoursPerWeek),
    monthlyWorkExpenses: String(c.monthlyWorkExpenses),
    targetRealHourly: String(c.targetRealHourly)
  }, {
    evaluationDate: options.evaluationDate ?? DESCRIPTOR.LAW_META.effectiveFrom,
    now
  });

  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      error: evalRes.errorField || 'unpaidExtraHoursPerWeek',
      reason: evalRes.reason || 'engine-retracted',
      rawValue: null,
      config: c,
      evalRes
    };
  }

  return { ok: true, error: null, reason: null, config: c, evalRes };
}

function projectRealHourlyFromStrict(strict) {
  if (!strict.ok) {
    return {
      ok: false,
      error: strict.error,
      reason: strict.reason,
      rawValue: strict.rawValue,
      config: strict.config
    };
  }

  const o = strict.evalRes.snapshot.outputs;
  const toNum = v => CK.toSafeIntegerOrThrow(v);
  const c = strict.config;

  const annualGrossCents = toNum(o.annualGrossCents);
  const annualAfterTaxCents = toNum(o.annualAfterTaxCents);
  const annualExpensesCents = toNum(o.annualExpensesCents);
  const annualTrueNetCents = toNum(o.annualTrueNetCents);
  const isNegativeNet = Boolean(o.isNegativeNet);

  const weeklyCommuteHoursTenths = toNum(o.weeklyCommuteHoursTenths);
  const weeklyTotalHoursTenths = toNum(o.weeklyTotalHoursTenths);
  const annualPaidHoursTenths = toNum(o.annualPaidHoursTenths);
  const annualCommuteHoursTenths = toNum(o.annualCommuteHoursTenths);
  const annualUnpaidExtraHoursTenths = toNum(o.annualUnpaidExtraHoursTenths);
  const annualUnpaidHoursTenths = toNum(o.annualUnpaidHoursTenths);
  const annualTotalHoursTenths = toNum(o.annualTotalHoursTenths);
  const unpaidWorkdaysTenths = toNum(o.unpaidWorkdaysTenths);

  const nominalHourlyCents = toNum(o.nominalHourlyCents);
  const afterTaxPaidHourlyCents = toNum(o.afterTaxPaidHourlyCents);
  const trueHourlyCents = toNum(o.trueHourlyCents);
  const trueHourlyWhole = toNum(o.trueHourlyWhole);
  const hourlyDropCents = toNum(o.hourlyDropCents);
  const wageDropTenthsPct = toNum(o.wageDropTenthsPct);

  const requiredGrossPay = toNum(o.requiredGrossPay);
  const grossPayDelta = toNum(o.grossPayDelta);
  const solvedTrueHourlyCents = toNum(o.solvedTrueHourlyCents);

  const periodFactor = c.payPeriod === 'monthly'
    ? 12
    : (c.payPeriod === 'weekly' ? c.workWeeksPerYear : 1);

  return {
    ok: true,
    error: null,
    reason: null,
    config: c,
    annualGrossCents,
    annualGross: annualGrossCents / 100,
    annualAfterTaxCents,
    annualAfterTax: annualAfterTaxCents / 100,
    annualExpensesCents,
    annualExpenses: annualExpensesCents / 100,
    annualTrueNetCents,
    annualTrueNet: annualTrueNetCents / 100,
    isNegativeNet,
    weeklyCommuteHoursTenths,
    weeklyCommuteHours: weeklyCommuteHoursTenths / 10,
    weeklyTotalHoursTenths,
    weeklyTotalHours: weeklyTotalHoursTenths / 10,
    annualPaidHoursTenths,
    annualPaidHours: annualPaidHoursTenths / 10,
    annualCommuteHoursTenths,
    annualCommuteHours: annualCommuteHoursTenths / 10,
    annualUnpaidExtraHoursTenths,
    annualUnpaidExtraHours: annualUnpaidExtraHoursTenths / 10,
    annualUnpaidHoursTenths,
    annualUnpaidHours: annualUnpaidHoursTenths / 10,
    annualTotalHoursTenths,
    annualTotalHours: annualTotalHoursTenths / 10,
    unpaidWorkdaysTenths,
    unpaidWorkdays: unpaidWorkdaysTenths / 10,
    nominalHourlyCents,
    nominalHourly: nominalHourlyCents / 100,
    afterTaxPaidHourlyCents,
    afterTaxPaidHourly: afterTaxPaidHourlyCents / 100,
    trueHourlyCents,
    trueHourly: trueHourlyCents / 100,
    trueHourlyWhole,
    hourlyDropCents,
    hourlyDrop: hourlyDropCents / 100,
    wageDropTenthsPct,
    wageDropPct: wageDropTenthsPct / 10,
    requiredGrossPay,
    requiredAnnualGross: Math.round(requiredGrossPay * periodFactor * 100) / 100,
    grossPayDelta,
    solvedTrueHourlyCents,
    solvedTrueHourly: solvedTrueHourlyCents / 100,
    canApplySolvedGross: requiredGrossPay <= 50000000 && requiredGrossPay !== c.grossPay
  };
}

function calculateRealHourly(raw = {}, options = {}) {
  return projectRealHourlyFromStrict(evaluateStrictRaw(raw, options));
}

function detectMatchingPreset(st) {
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    const same = Object.keys(p).every(k => st[k] === p[k]);
    if (same) return key;
  }
  return null;
}

// Compact, strictly validated URL hash codec (emitted ONLY when #shareIncludeScenarioBtn opt-in is active).
function encodeScenarioHash(st) {
  const parts = [
    st.payPeriod,
    String(st.grossPay),
    formatTenthsCanonical(st.taxRatePct),
    formatTenthsCanonical(st.paidHoursPerWeek),
    formatTenthsCanonical(st.workWeeksPerYear),
    String(st.commuteMinsPerDay),
    formatTenthsCanonical(st.commuteDaysPerWeek),
    formatTenthsCanonical(st.unpaidExtraHoursPerWeek),
    String(st.monthlyWorkExpenses),
    String(st.targetRealHourly),
    st.currencySymbol || ''
  ];
  return '#s=' + encodeURIComponent(parts.join('|'));
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || !hashStr.startsWith('#s=')) return null;
  let decoded = '';
  try {
    decoded = decodeURIComponent(hashStr.slice(3));
  } catch {
    return null;
  }
  const parts = decoded.split('|');
  if (parts.length !== 10 && parts.length !== 11) return null;

  const candidate = {
    payPeriod: parts[0],
    grossPay: parts[1],
    taxRatePct: parts[2],
    paidHoursPerWeek: parts[3],
    workWeeksPerYear: parts[4],
    commuteMinsPerDay: parts[5],
    commuteDaysPerWeek: parts[6],
    unpaidExtraHoursPerWeek: parts[7],
    monthlyWorkExpenses: parts[8],
    targetRealHourly: parts[9],
    currencySymbol: parts.length === 11 ? parts[10] : '$'
  };

  const checked = validateRawCandidate(candidate);
  if (!checked.ok || !isValidCrossFieldConfig(checked.parsed)) return null;
  return normalizeStateRuntime(checked.parsed);
}

return Object.freeze({
  CALC_META,
  CURRENCY_OPTIONS,
  PAY_PERIOD_OPTIONS,
  MAX_WEEKLY_TOTAL_MINS_TENTHS,
  PRESET_SCENARIOS,
  formatTenthsCanonical,
  parseIntegerStrict,
  parseTenthsStrict,
  computeWeeklyCommittedMinsTenths,
  normalizeStateRuntime,
  isValidCrossFieldConfig,
  evaluateStrictRaw,
  projectRealHourlyFromStrict,
  calculateRealHourly,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash
});
})();

if (typeof module !== 'undefined') {
  module.exports = RealHourlyCalc;
}
