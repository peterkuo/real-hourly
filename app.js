'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const realHourlyMod = isNodeCjs
  ? require('./calc.js')
  : (typeof RealHourlyCalc !== 'undefined' ? RealHourlyCalc : null);

if (!realHourlyMod) {
  throw new Error('RealHourlyCalc (calc.js) must be loaded before app.js');
}

const {
  CURRENCY_OPTIONS,
  PAY_PERIOD_OPTIONS,
  PRESET_SCENARIOS,
  formatTenthsCanonical,
  parseIntegerStrict,
  parseTenthsStrict,
  normalizeStateRuntime,
  isValidCrossFieldConfig,
  evaluateStrictRaw,
  projectRealHourlyFromStrict,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash
} = realHourlyMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    payPeriod: { type: 'enum', options: [...PAY_PERIOD_OPTIONS], default: 'monthly' },
    currencySymbol: { type: 'enum', options: [...CURRENCY_OPTIONS], default: '$', optionalInV1: true },
    grossPay: { type: 'int', min: 0, max: 50000000, default: 4500, v2String: true },
    taxRatePct: { type: 'tenths', min: 0, max: 80, default: 18 },
    paidHoursPerWeek: { type: 'tenths', min: 1, max: 120, default: 40 },
    workWeeksPerYear: { type: 'tenths', min: 1, max: 52, default: 48 },
    commuteMinsPerDay: { type: 'int', min: 0, max: 480, default: 70, v2String: false },
    commuteDaysPerWeek: { type: 'tenths', min: 0, max: 7, default: 4 },
    unpaidExtraHoursPerWeek: { type: 'tenths', min: 0, max: 80, default: 4.5 },
    monthlyWorkExpenses: { type: 'int', min: 0, max: 5000000, default: 380, v2String: true },
    targetRealHourly: { type: 'int', min: 0, max: 100000, default: 25, v2String: true }
  }, {
    normalizeState: normalizeStateRuntime,
    crossCheck: isValidCrossFieldConfig
  });

  const fmtNum = (n, decimals = 2) => {
    const factor = 10 ** decimals;
    const absVal = Math.round(Math.abs(n) * factor) / factor;
    return absVal.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  };
  const fmtMoney = (n, sym = '$', decimals = 2) => {
    const factor = 10 ** decimals;
    const roundedMag = Math.round(Math.abs(n) * factor);
    const neg = n < 0 && roundedMag > 0 ? '−' : '';
    const absVal = roundedMag / factor;
    return `${neg}${sym}${absVal.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  };
  const fmtSignedMoney = (n, sym = '$', decimals = 0) => {
    const factor = 10 ** decimals;
    const roundedMag = Math.round(Math.abs(n) * factor);
    const absVal = roundedMag / factor;
    const formatted = absVal.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    if (roundedMag === 0) return `${sym}${formatted}`;
    return `${n > 0 ? '+' : '−'}${sym}${formatted}`;
  };

  const ALL_INPUT_FIELDS = [
    'grossPay', 'taxRatePct', 'paidHoursPerWeek', 'workWeeksPerYear',
    'commuteMinsPerDay', 'commuteDaysPerWeek', 'unpaidExtraHoursPerWeek',
    'monthlyWorkExpenses', 'targetRealHourly'
  ];

  const PRESET_BTN_MAP = [
    ['hybrid', 'presetHybridBtn'],
    ['onsite', 'presetOnsiteBtn'],
    ['remote', 'presetRemoteBtn'],
    ['freelance', 'presetFreelanceBtn']
  ];

  const grossStepForPeriod = st =>
    (st.payPeriod === 'annual' ? 2000 : (st.payPeriod === 'weekly' ? 100 : 250));

  const periodShortLabel = (period, t) =>
    (period === 'annual' ? t.periodShortYr : (period === 'weekly' ? t.periodShortWk : t.periodShortMo));

  const periodFullLabel = (period, t) =>
    (period === 'annual' ? t.periodAnnual : (period === 'weekly' ? t.periodWeekly : t.periodMonthly));

  let latestSolvedGross = null;

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'real-hourly',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    inputs: [
      {
        id: 'grossPay', field: 'grossPay',
        parse: raw => parseIntegerStrict(raw, { min: 0, max: 50000000 }),
        stepDownId: 'grossDown', stepUpId: 'grossUp',
        stepDelta: grossStepForPeriod, stepMin: 0, stepMax: 50000000
      },
      {
        id: 'taxRatePct', field: 'taxRatePct',
        parse: raw => parseTenthsStrict(raw, { min: 0, max: 80 }),
        stepDownId: 'taxDown', stepUpId: 'taxUp', stepDelta: 1, stepMin: 0, stepMax: 80, stepPrecision: 1
      },
      {
        id: 'paidHoursPerWeek', field: 'paidHoursPerWeek',
        parse: raw => parseTenthsStrict(raw, { min: 1, max: 120 }),
        stepDownId: 'paidHoursDown', stepUpId: 'paidHoursUp', stepDelta: 1, stepMin: 1, stepMax: 120, stepPrecision: 1
      },
      {
        id: 'workWeeksPerYear', field: 'workWeeksPerYear',
        parse: raw => parseTenthsStrict(raw, { min: 1, max: 52 }),
        stepDownId: 'workWeeksDown', stepUpId: 'workWeeksUp', stepDelta: 1, stepMin: 1, stepMax: 52, stepPrecision: 1
      },
      {
        id: 'commuteMinsPerDay', field: 'commuteMinsPerDay',
        parse: raw => parseIntegerStrict(raw, { min: 0, max: 480 }),
        stepDownId: 'commuteMinsDown', stepUpId: 'commuteMinsUp', stepDelta: 10, stepMin: 0, stepMax: 480
      },
      {
        id: 'commuteDaysPerWeek', field: 'commuteDaysPerWeek',
        parse: raw => parseTenthsStrict(raw, { min: 0, max: 7 }),
        stepDownId: 'commuteDaysDown', stepUpId: 'commuteDaysUp', stepDelta: 1, stepMin: 0, stepMax: 7, stepPrecision: 1
      },
      {
        id: 'unpaidExtraHoursPerWeek', field: 'unpaidExtraHoursPerWeek',
        parse: raw => parseTenthsStrict(raw, { min: 0, max: 80 }),
        stepDownId: 'unpaidExtraDown', stepUpId: 'unpaidExtraUp', stepDelta: 0.5, stepMin: 0, stepMax: 80, stepPrecision: 1
      },
      {
        id: 'monthlyWorkExpenses', field: 'monthlyWorkExpenses',
        parse: raw => parseIntegerStrict(raw, { min: 0, max: 5000000 }),
        stepDownId: 'expensesDown', stepUpId: 'expensesUp', stepDelta: 50, stepMin: 0, stepMax: 5000000
      },
      {
        id: 'targetRealHourly', field: 'targetRealHourly',
        parse: raw => parseIntegerStrict(raw, { min: 0, max: 100000 }),
        stepDownId: 'targetDown', stepUpId: 'targetUp', stepDelta: 1, stepMin: 0, stepMax: 100000
      }
    ],
    segmented: [
      {
        selector: '[data-pay-period]',
        datasetKey: 'payPeriod',
        field: 'payPeriod'
      }
    ],
    renderView({ state, drafts, hasDraftError, t }) {
      const matchedPreset = hasDraftError ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const curSelect = el('currencySelect');
      if (curSelect) {
        curSelect.value = state.currencySymbol;
        if (t.currencyAria) curSelect.setAttribute('aria-label', t.currencyAria);
      }

      const gStep = grossStepForPeriod(state);
      const gDown = el('grossDown');
      const gUp = el('grossUp');
      if (gDown) {
        gDown.textContent = `−${gStep}`;
        gDown.setAttribute('aria-label', `-${gStep}`);
      }
      if (gUp) {
        gUp.textContent = `+${gStep}`;
        gUp.setAttribute('aria-label', `+${gStep}`);
      }

      // Combine validated state with any active unvalidated drafts so error retraction identifies the active field
      const candidate = { ...state };
      for (const [k, raw] of Object.entries(drafts)) {
        candidate[k] = raw === '__BAD_INPUT__' ? '' : raw;
      }

      const strict = evaluateStrictRaw(candidate);
      const res = projectRealHourlyFromStrict(strict);

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const pill = el('statusPill');
      const solverBadge = el('solverBadge');
      const banner = el('insightBanner');
      const applyBtn = el('applySolvedGrossBtn');
      const heroOut = el('trueHourlyOut');

      if (!res.ok || !strict.ok) {
        latestSolvedGross = null;
        if (applyBtn) applyBtn.disabled = true;
        const badInput = res.error ? el(res.error) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const stepAttr = badInput?.dataset.step || '1';
        let errMsg = res.reason === 'exceeds-168h-physical-week'
          ? t.invalidWeek168
          : (stepAttr === '0.1'
              ? t.invalidTenthsFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
              : t.invalidWholeFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr));

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        heroOut.classList.remove('is-negative');
        for (const id of [
          'trueHourlyOut', 'nominalInlineOut', 'barNominalVal', 'barAfterTaxVal', 'barTrueVal',
          'kpiTrueNetOut', 'kpiTotalTimeOut', 'kpiUnpaidDrainOut', 'kpiAnnualExpOut',
          'solverReqGrossOut', 'solverGapOut', 'solverVerifiedOut', 'solverAnnualReqOut'
        ]) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barNominalFill').style.width = '0%';
        el('barAfterTaxFill').style.width = '0%';
        el('barTrueFill').style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        solverBadge.dataset.status = 'warn';
        solverBadge.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();
      const snap = strict.evalRes.snapshot;
      const traceNode = el('traceRuleVal');
      if (traceNode && snap) {
        traceNode.textContent = `${snap.ruleSetId} · ${snap.evaluationDate}`;
      }

      const sym = state.currencySymbol;
      const perHr = t.perHourSuffix;
      const pShort = periodShortLabel(state.payPeriod, t);

      heroOut.textContent = `${fmtMoney(res.trueHourly, sym, 2)}${perHr}`;
      heroOut.classList.toggle('is-negative', res.isNegativeNet);
      el('nominalInlineOut').textContent = `${t.barNominalLabel}: ${fmtMoney(res.nominalHourly, sym, 2)}${perHr}`;

      // Visual comparison bars scaled relative to max magnitude hourly rate (including negative loss scale, P2-02)
      const maxBarRate = Math.max(res.nominalHourly, res.afterTaxPaidHourly, Math.abs(res.trueHourly), 0.01);
      const nomWidth = res.nominalHourly > 0 ? Math.min(100, (res.nominalHourly / maxBarRate) * 100) : 0;
      const afterWidth = res.afterTaxPaidHourly > 0 ? Math.min(100, (res.afterTaxPaidHourly / maxBarRate) * 100) : 0;
      const trueWidth = res.trueHourly > 0
        ? Math.min(100, (res.trueHourly / maxBarRate) * 100)
        : (res.isNegativeNet ? Math.min(100, Math.max(8, (Math.abs(res.trueHourly) / maxBarRate) * 100)) : 0);

      el('barNominalFill').style.width = `${nomWidth.toFixed(1)}%`;
      el('barAfterTaxFill').style.width = `${afterWidth.toFixed(1)}%`;
      const barTrueFill = el('barTrueFill');
      barTrueFill.style.width = `${trueWidth.toFixed(1)}%`;
      barTrueFill.classList.toggle('is-negative', res.isNegativeNet);

      el('barNominalVal').textContent = fmtMoney(res.nominalHourly, sym, 2);
      el('barAfterTaxVal').textContent = fmtMoney(res.afterTaxPaidHourly, sym, 2);
      const barTrueVal = el('barTrueVal');
      barTrueVal.textContent = fmtMoney(res.trueHourly, sym, 2);
      barTrueVal.classList.toggle('negative-text', res.isNegativeNet);
      barTrueVal.classList.toggle('accent-text', !res.isNegativeNet);

      // Status pill
      if (res.isNegativeNet) {
        pill.dataset.status = 'negative';
        pill.textContent = t.statusNegative;
      } else if (res.wageDropTenthsPct > 0) {
        pill.dataset.status = res.wageDropTenthsPct >= 350 ? 'warn' : 'ok';
        pill.textContent = t.statusDropFmt.replaceAll('{pct}', fmtNum(res.wageDropPct, 1));
      } else if (res.wageDropTenthsPct < 0) {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusGainFmt.replaceAll('{pct}', fmtNum(Math.abs(res.wageDropPct), 1));
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusParity;
      }

      // 4 KPI cells (preserve exact cents when annualTrueNetCents is non-integer dollar, e.g. -0.50 -> -$0.50, P1-01)
      const netDecimals = res.annualTrueNetCents % 100 === 0 ? 0 : 2;
      const kpiNet = el('kpiTrueNetOut');
      kpiNet.textContent = fmtMoney(res.annualTrueNet, sym, netDecimals);
      kpiNet.classList.toggle('negative-text', res.isNegativeNet);
      el('kpiTotalTimeOut').textContent = t.kpiHoursFmt
        .replaceAll('{wk}', fmtNum(res.weeklyTotalHours, 1))
        .replaceAll('{yr}', fmtNum(res.annualTotalHours, 0));
      el('kpiUnpaidDrainOut').textContent = t.kpiDrainFmt
        .replaceAll('{hrs}', fmtNum(res.annualUnpaidHours, 1))
        .replaceAll('{days}', fmtNum(res.unpaidWorkdays, 1));
      el('kpiAnnualExpOut').textContent = fmtMoney(res.annualExpenses, sym, 0);

      // Insight banner
      if (res.isNegativeNet) {
        banner.dataset.tone = 'negative';
        banner.textContent = t.insightNegativeFmt
          .replaceAll('{loss}', fmtMoney(Math.abs(res.annualTrueNet), sym, netDecimals))
          .replaceAll('{rate}', fmtMoney(Math.abs(res.trueHourly), sym, 2));
      } else if (res.annualUnpaidHoursTenths === 0 && res.annualExpensesCents === 0) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightZeroUnpaidFmt
          .replaceAll('{rate}', fmtMoney(res.trueHourly, sym, 2));
      } else {
        banner.dataset.tone = res.wageDropTenthsPct >= 350 ? 'warn' : 'ok';
        banner.textContent = t.insightDropFmt
          .replaceAll('{unpaidH}', fmtNum(res.annualUnpaidHours, 1))
          .replaceAll('{days}', fmtNum(res.unpaidWorkdays, 1))
          .replaceAll('{exp}', fmtMoney(res.annualExpenses, sym, 0))
          .replaceAll('{drop}', fmtMoney(Math.max(0, res.hourlyDrop), sym, 2));
      }

      // Reverse Target Gross Solver Card
      el('solverReqGrossOut').textContent = `${fmtMoney(res.requiredGrossPay, sym, 0)} / ${pShort}`;
      el('solverGapOut').textContent = `${fmtSignedMoney(res.grossPayDelta, sym, 0)} / ${pShort}`;
      el('solverVerifiedOut').textContent = `${fmtMoney(res.solvedTrueHourly, sym, 2)}${perHr}`;
      el('solverAnnualReqOut').textContent = fmtMoney(res.requiredAnnualGross, sym, 0);

      if (res.requiredGrossPay > 50000000) {
        solverBadge.dataset.status = 'warn';
        solverBadge.textContent = t.solverOverMaxWarn;
      } else if (res.grossPayDelta > 0) {
        solverBadge.dataset.status = 'warn';
        solverBadge.textContent = t.solverBadgeNeedFmt
          .replaceAll('{delta}', fmtMoney(res.grossPayDelta, sym, 0))
          .replaceAll('{period}', pShort);
      } else if (res.grossPayDelta < 0) {
        solverBadge.dataset.status = 'ok';
        solverBadge.textContent = t.solverBadgeMetFmt
          .replaceAll('{buffer}', fmtMoney(Math.abs(res.grossPayDelta), sym, 0));
      } else {
        solverBadge.dataset.status = 'ok';
        solverBadge.textContent = t.solverBadgeExact;
      }

      latestSolvedGross = res.canApplySolvedGross ? res.requiredGrossPay : null;
      if (applyBtn) {
        applyBtn.disabled = !res.canApplySolvedGross;
      }

      return { ...res, actionsAllowed: true, snapshot: snap };
    },
    buildSharePayload({ evalResult: res, state, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Strict Default-Deny Privacy on Share: without explicit opt-in, Share never includes personal figures or #s=...
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const sym = state.currencySymbol;
      const pName = periodFullLabel(state.payPeriod, t);
      const netDecimals = res.annualTrueNetCents % 100 === 0 ? 0 : 2;
      const dropPctStr = res.nominalHourlyCents === 0 ? '—' : fmtNum(res.wageDropPct, 1);
      const summary = t.summaryTemplate
        .replaceAll('{gross}', fmtMoney(state.grossPay, sym, 0))
        .replaceAll('{period}', pName)
        .replaceAll('{tax}', formatTenthsCanonical(state.taxRatePct))
        .replaceAll('{nominal}', fmtMoney(res.nominalHourly, sym, 2))
        .replaceAll('{afterTax}', fmtMoney(res.afterTaxPaidHourly, sym, 2))
        .replaceAll('{trueRate}', fmtMoney(res.trueHourly, sym, 2))
        .replaceAll('{dropPct}', dropPctStr)
        .replaceAll('{trueNet}', fmtMoney(res.annualTrueNet, sym, netDecimals))
        .replaceAll('{expenses}', fmtMoney(res.annualExpenses, sym, 0))
        .replaceAll('{wkHours}', fmtNum(res.weeklyTotalHours, 1))
        .replaceAll('{yrHours}', fmtNum(res.annualTotalHours, 1))
        .replaceAll('{unpaidHours}', fmtNum(res.annualUnpaidHours, 1))
        .replaceAll('{unpaidDays}', fmtNum(res.unpaidWorkdays, 1))
        .replaceAll('{target}', fmtMoney(state.targetRealHourly, sym, 0))
        .replaceAll('{reqGross}', fmtMoney(res.requiredGrossPay, sym, 0));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const unitLabel = state.currencySymbol || 'currency';
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.payPeriodLabel }, { kind: 'text', value: state.payPeriod }, { kind: 'text', value: 'period' }],
        [{ kind: 'text', value: t.grossPayLabel }, { kind: 'validated-number', minor: BigInt(state.grossPay), digits: 0 }, { kind: 'text', value: `${unitLabel}/${state.payPeriod}` }],
        [{ kind: 'text', value: t.taxRateLabel }, { kind: 'validated-number', minor: BigInt(Math.round(state.taxRatePct * 10)), digits: 1 }, { kind: 'text', value: '%' }],
        [{ kind: 'text', value: t.paidHoursLabel }, { kind: 'validated-number', minor: BigInt(Math.round(state.paidHoursPerWeek * 10)), digits: 1 }, { kind: 'text', value: 'h/week' }],
        [{ kind: 'text', value: t.workWeeksLabel }, { kind: 'validated-number', minor: BigInt(Math.round(state.workWeeksPerYear * 10)), digits: 1 }, { kind: 'text', value: 'weeks/year' }],
        [{ kind: 'text', value: t.commuteMinsLabel }, { kind: 'validated-number', minor: BigInt(state.commuteMinsPerDay), digits: 0 }, { kind: 'text', value: 'min/day' }],
        [{ kind: 'text', value: t.commuteDaysLabel }, { kind: 'validated-number', minor: BigInt(Math.round(state.commuteDaysPerWeek * 10)), digits: 1 }, { kind: 'text', value: 'days/week' }],
        [{ kind: 'text', value: t.unpaidExtraLabel }, { kind: 'validated-number', minor: BigInt(Math.round(state.unpaidExtraHoursPerWeek * 10)), digits: 1 }, { kind: 'text', value: 'h/week' }],
        [{ kind: 'text', value: t.monthlyExpensesLabel }, { kind: 'validated-number', minor: BigInt(state.monthlyWorkExpenses), digits: 0 }, { kind: 'text', value: `${unitLabel}/month` }],
        [{ kind: 'text', value: t.barNominalLabel }, { kind: 'validated-number', minor: BigInt(res.nominalHourlyCents), digits: 2 }, { kind: 'text', value: `${unitLabel}/hour` }],
        [{ kind: 'text', value: t.barAfterTaxLabel }, { kind: 'validated-number', minor: BigInt(res.afterTaxPaidHourlyCents), digits: 2 }, { kind: 'text', value: `${unitLabel}/hour` }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'validated-number', minor: BigInt(res.trueHourlyCents), digits: 2 }, { kind: 'text', value: `${unitLabel}/hour` }],
        [{ kind: 'text', value: t.kpiTrueNetLabel }, { kind: 'validated-number', minor: BigInt(res.annualTrueNetCents), digits: 2 }, { kind: 'text', value: `${unitLabel}/year` }],
        [{ kind: 'text', value: t.kpiAnnualExpLabel }, { kind: 'validated-number', minor: BigInt(res.annualExpensesCents), digits: 2 }, { kind: 'text', value: `${unitLabel}/year` }],
        [{ kind: 'text', value: t.kpiTotalTimeLabel }, { kind: 'validated-number', minor: BigInt(res.annualTotalHoursTenths), digits: 1 }, { kind: 'text', value: 'h/year' }],
        [{ kind: 'text', value: t.kpiUnpaidDrainLabel }, { kind: 'validated-number', minor: BigInt(res.annualUnpaidHoursTenths), digits: 1 }, { kind: 'text', value: 'h/year' }],
        [{ kind: 'text', value: t.targetHourlyLabel }, { kind: 'validated-number', minor: BigInt(state.targetRealHourly), digits: 0 }, { kind: 'text', value: `${unitLabel}/hour` }],
        [{ kind: 'text', value: t.solverReqGrossLabel }, { kind: 'validated-number', minor: BigInt(res.requiredGrossPay), digits: 0 }, { kind: 'text', value: `${unitLabel}/${state.payPeriod}` }],
        [{ kind: 'text', value: t.solverGapLabel }, { kind: 'validated-number', minor: BigInt(res.grossPayDelta), digits: 0 }, { kind: 'text', value: `${unitLabel}/${state.payPeriod}` }]
      ];
    }
  });

  // Wire multi-field quick scenario preset buttons via workbench.applyExternalState so inputs & Undo/Redo stay 100% synced
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      const curSym = workbench.getState().currencySymbol;
      workbench.applyExternalState(
        { ...preset, currencySymbol: curSym },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  const currencySelect = el('currencySelect');
  if (currencySelect) {
    currencySelect.onchange = () => {
      const val = CURRENCY_OPTIONS.includes(currencySelect.value) ? currencySelect.value : '$';
      workbench.applyMutation({ patch: { currencySymbol: val } });
    };
  }

  const applySolvedBtn = el('applySolvedGrossBtn');
  if (applySolvedBtn) {
    applySolvedBtn.onclick = () => {
      if (latestSolvedGross === null || latestSolvedGross > 50000000) return;
      const nextSt = { ...workbench.getState(), grossPay: latestSolvedGross };
      workbench.applyExternalState(nextSt, {
        persist: true,
        pushToHistory: true,
        historyLabel: 'apply-solved-gross'
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = realHourlyMod;
}
})();
