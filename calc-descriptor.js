'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "real-hourly",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "GLOBAL",
    "jurisdiction": "Global-Universal",
    "taxYear": "2026",
    "effectiveFrom": "2000-01-01",
    "effectiveTo": "2099-12-31",
    "reviewDue": "2099-12-31",
    "authority": "Universal Effective Hourly Wage & Time-Allocation Accounting Identity",
    "officialUrl": "https://www.ilo.org/topics/working-time-and-work-organization",
    "checkedAt": "2026-12-30",
    "timeZone": "UTC",
    "sources": [
      "True Effective Hourly Wage = (Annual After-Tax Pay - Annual Work-Related Expenses) / Annual Total Committed Work & Commute Hours",
      "Exact closed-form discrete inverse solver for minimum integer gross pay achieving target real hourly rate under HALF_UP cent rounding"
    ],
    "exclusions": [
      "Country-specific progressive tax brackets, mandatory social security formulas, and platform withholding rules (user enters effective deduction % or 0% for net input)"
    ],
    "assumptions": [
      "All intermediate time quantities use exact 1/6000-hour integer units; monetary amounts use exact 1/100 minor units (cents) with HALF_UP display rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "global-real-hourly-v1",
      "from": "2000-01-01",
      "toExclusive": "2100-01-01",
      "paramsRef": "globalV1"
    }
  ],
  "format": {
    "currency": "XXX",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "payPeriod",
      "type": "enum",
      "options": [
        "monthly",
        "annual",
        "weekly"
      ],
      "default": "monthly",
      "privacy": "public",
      "required": true
    },
    {
      "id": "grossPay",
      "type": "integer",
      "min": "0",
      "max": "50000000",
      "default": "4500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxRatePct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "800",
      "default": "18",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "paidHoursPerWeek",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "1200",
      "default": "40",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "workWeeksPerYear",
      "type": "decimal",
      "scale": 1,
      "min": "10",
      "max": "520",
      "default": "48",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "commuteMinsPerDay",
      "type": "integer",
      "min": "0",
      "max": "480",
      "default": "70",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "commuteDaysPerWeek",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "70",
      "default": "4",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "unpaidExtraHoursPerWeek",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "800",
      "default": "4.5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyWorkExpenses",
      "type": "integer",
      "min": "0",
      "max": "5000000",
      "default": "380",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "targetRealHourly",
      "type": "integer",
      "min": "0",
      "max": "100000",
      "default": "25",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "hybrid-office",
      "kind": "synthetic",
      "values": {
        "payPeriod": "monthly",
        "grossPay": "4500",
        "taxRatePct": "18",
        "paidHoursPerWeek": "40",
        "workWeeksPerYear": "48",
        "commuteMinsPerDay": "70",
        "commuteDaysPerWeek": "4",
        "unpaidExtraHoursPerWeek": "4.5",
        "monthlyWorkExpenses": "380",
        "targetRealHourly": "25"
      }
    },
    {
      "id": "long-commute-onsite",
      "kind": "synthetic",
      "values": {
        "payPeriod": "monthly",
        "grossPay": "5200",
        "taxRatePct": "22",
        "paidHoursPerWeek": "40",
        "workWeeksPerYear": "49",
        "commuteMinsPerDay": "110",
        "commuteDaysPerWeek": "5",
        "unpaidExtraHoursPerWeek": "6",
        "monthlyWorkExpenses": "620",
        "targetRealHourly": "28"
      }
    },
    {
      "id": "remote-zero-commute",
      "kind": "synthetic",
      "values": {
        "payPeriod": "monthly",
        "grossPay": "4500",
        "taxRatePct": "18",
        "paidHoursPerWeek": "40",
        "workWeeksPerYear": "48",
        "commuteMinsPerDay": "0",
        "commuteDaysPerWeek": "0",
        "unpaidExtraHoursPerWeek": "2",
        "monthlyWorkExpenses": "90",
        "targetRealHourly": "25"
      }
    },
    {
      "id": "freelance-side-gig",
      "kind": "synthetic",
      "values": {
        "payPeriod": "weekly",
        "grossPay": "1200",
        "taxRatePct": "15",
        "paidHoursPerWeek": "35",
        "workWeeksPerYear": "46",
        "commuteMinsPerDay": "90",
        "commuteDaysPerWeek": "6",
        "unpaidExtraHoursPerWeek": "11",
        "monthlyWorkExpenses": "950",
        "targetRealHourly": "20"
      }
    }
  ],
  "params": {
    "globalV1": {
      "maxGrossPay": "50000000",
      "maxTaxTenths": "800",
      "maxPaidHoursTenths": "1200",
      "maxWorkWeeksTenths": "520",
      "maxCommuteMins": "480",
      "maxCommuteDaysTenths": "70",
      "maxUnpaidExtraTenths": "800",
      "maxWeeklyTotalMinsTenths": "100800",
      "maxMonthlyExpenses": "5000000",
      "maxTargetHourly": "100000"
    }
  },
  "nodes": [
    {
      "id": "isMonthly",
      "op": "logic.eq",
      "args": [
        "$in.payPeriod",
        {
          "literal": "monthly"
        }
      ]
    },
    {
      "id": "isWeekly",
      "op": "logic.eq",
      "args": [
        "$in.payPeriod",
        {
          "literal": "weekly"
        }
      ]
    },
    {
      "id": "checkedGrossPay",
      "op": "round.clamp",
      "args": [
        "$in.grossPay"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossPay",
      "errorField": "grossPay"
    },
    {
      "id": "checkedTaxTenths",
      "op": "round.clamp",
      "args": [
        "$in.taxRatePct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTaxTenths",
      "errorField": "taxRatePct"
    },
    {
      "id": "checkedPaidHoursTenths",
      "op": "round.clamp",
      "args": [
        "$in.paidHoursPerWeek"
      ],
      "hardMin": {
        "int": "10"
      },
      "hardMax": "$p.maxPaidHoursTenths",
      "errorField": "paidHoursPerWeek"
    },
    {
      "id": "checkedWorkWeeksTenths",
      "op": "round.clamp",
      "args": [
        "$in.workWeeksPerYear"
      ],
      "hardMin": {
        "int": "10"
      },
      "hardMax": "$p.maxWorkWeeksTenths",
      "errorField": "workWeeksPerYear"
    },
    {
      "id": "checkedCommuteMins",
      "op": "round.clamp",
      "args": [
        "$in.commuteMinsPerDay"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCommuteMins",
      "errorField": "commuteMinsPerDay"
    },
    {
      "id": "checkedCommuteDaysTenths",
      "op": "round.clamp",
      "args": [
        "$in.commuteDaysPerWeek"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCommuteDaysTenths",
      "errorField": "commuteDaysPerWeek"
    },
    {
      "id": "checkedUnpaidExtraTenths",
      "op": "round.clamp",
      "args": [
        "$in.unpaidExtraHoursPerWeek"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxUnpaidExtraTenths",
      "errorField": "unpaidExtraHoursPerWeek"
    },
    {
      "id": "checkedMonthlyExpenses",
      "op": "round.clamp",
      "args": [
        "$in.monthlyWorkExpenses"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyExpenses",
      "errorField": "monthlyWorkExpenses"
    },
    {
      "id": "checkedTargetHourly",
      "op": "round.clamp",
      "args": [
        "$in.targetRealHourly"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTargetHourly",
      "errorField": "targetRealHourly"
    },
    {
      "id": "weeklyPaidMinsTenths",
      "op": "math.mul",
      "args": [
        "$n.checkedPaidHoursTenths",
        {
          "int": "60"
        }
      ]
    },
    {
      "id": "weeklyCommuteMinsTenths",
      "op": "math.mul",
      "args": [
        "$n.checkedCommuteMins",
        "$n.checkedCommuteDaysTenths"
      ]
    },
    {
      "id": "weeklyUnpaidExtraMinsTenths",
      "op": "math.mul",
      "args": [
        "$n.checkedUnpaidExtraTenths",
        {
          "int": "60"
        }
      ]
    },
    {
      "id": "weeklyUnpaidTotalMinsTenths",
      "op": "math.add",
      "args": [
        "$n.weeklyCommuteMinsTenths",
        "$n.weeklyUnpaidExtraMinsTenths"
      ]
    },
    {
      "id": "rawWeeklyTotalMinsTenths",
      "op": "math.add",
      "args": [
        "$n.weeklyPaidMinsTenths",
        "$n.weeklyUnpaidTotalMinsTenths"
      ]
    },
    {
      "id": "checkedWeeklyTotalMinsTenths",
      "op": "round.clamp",
      "args": [
        "$n.rawWeeklyTotalMinsTenths"
      ],
      "hardMin": {
        "int": "600"
      },
      "hardMax": "$p.maxWeeklyTotalMinsTenths",
      "errorField": "unpaidExtraHoursPerWeek"
    },
    {
      "id": "weeklyCommuteHoursTenths",
      "op": "math.divRound",
      "args": [
        "$n.weeklyCommuteMinsTenths",
        {
          "int": "60"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "weeklyTotalHoursTenths",
      "op": "math.divRound",
      "args": [
        "$n.checkedWeeklyTotalMinsTenths",
        {
          "int": "60"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualPaidUnits",
      "op": "math.mul",
      "args": [
        "$n.weeklyPaidMinsTenths",
        "$n.checkedWorkWeeksTenths"
      ]
    },
    {
      "id": "annualCommuteUnits",
      "op": "math.mul",
      "args": [
        "$n.weeklyCommuteMinsTenths",
        "$n.checkedWorkWeeksTenths"
      ]
    },
    {
      "id": "annualUnpaidExtraUnits",
      "op": "math.mul",
      "args": [
        "$n.weeklyUnpaidExtraMinsTenths",
        "$n.checkedWorkWeeksTenths"
      ]
    },
    {
      "id": "annualUnpaidTotalUnits",
      "op": "math.mul",
      "args": [
        "$n.weeklyUnpaidTotalMinsTenths",
        "$n.checkedWorkWeeksTenths"
      ]
    },
    {
      "id": "annualTotalCommittedUnits",
      "op": "math.mul",
      "args": [
        "$n.checkedWeeklyTotalMinsTenths",
        "$n.checkedWorkWeeksTenths"
      ]
    },
    {
      "id": "annualPaidHoursTenths",
      "op": "math.divRound",
      "args": [
        "$n.annualPaidUnits",
        {
          "int": "600"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualCommuteHoursTenths",
      "op": "math.divRound",
      "args": [
        "$n.annualCommuteUnits",
        {
          "int": "600"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualUnpaidExtraHoursTenths",
      "op": "math.divRound",
      "args": [
        "$n.annualUnpaidExtraUnits",
        {
          "int": "600"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualUnpaidHoursTenths",
      "op": "math.divRound",
      "args": [
        "$n.annualUnpaidTotalUnits",
        {
          "int": "600"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualTotalHoursTenths",
      "op": "math.divRound",
      "args": [
        "$n.annualTotalCommittedUnits",
        {
          "int": "600"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "unpaidWorkdaysTenths",
      "op": "math.divRound",
      "args": [
        "$n.annualUnpaidTotalUnits",
        {
          "int": "4800"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "weeklyCentsFactor",
      "op": "math.mul",
      "args": [
        "$n.checkedWorkWeeksTenths",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "nonMonthlyCentsFactor",
      "op": "logic.if",
      "args": [
        "$n.isWeekly",
        "$n.weeklyCentsFactor",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "periodCentsFactor",
      "op": "logic.if",
      "args": [
        "$n.isMonthly",
        {
          "int": "1200"
        },
        "$n.nonMonthlyCentsFactor"
      ]
    },
    {
      "id": "annualGrossCents",
      "op": "math.mul",
      "args": [
        "$n.checkedGrossPay",
        "$n.periodCentsFactor"
      ]
    },
    {
      "id": "retainTaxTenths",
      "op": "math.sub",
      "args": [
        {
          "int": "1000"
        },
        "$n.checkedTaxTenths"
      ]
    },
    {
      "id": "annualAfterTaxCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossCents",
        "$n.retainTaxTenths",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualExpensesCents",
      "op": "math.mul",
      "args": [
        "$n.checkedMonthlyExpenses",
        {
          "int": "1200"
        }
      ]
    },
    {
      "id": "annualTrueNetCents",
      "op": "math.sub",
      "args": [
        "$n.annualAfterTaxCents",
        "$n.annualExpensesCents"
      ]
    },
    {
      "id": "isNegativeNet",
      "op": "logic.lt",
      "args": [
        "$n.annualTrueNetCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nominalHourlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossCents",
        {
          "int": "6000"
        },
        "$n.annualPaidUnits"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "afterTaxPaidHourlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualAfterTaxCents",
        {
          "int": "6000"
        },
        "$n.annualPaidUnits"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trueHourlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualTrueNetCents",
        {
          "int": "6000"
        },
        "$n.annualTotalCommittedUnits"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "trueHourlyWhole",
      "op": "math.divRound",
      "args": [
        "$n.trueHourlyCents",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hourlyDropCents",
      "op": "math.sub",
      "args": [
        "$n.nominalHourlyCents",
        "$n.trueHourlyCents"
      ]
    },
    {
      "id": "hasPositiveNominal",
      "op": "logic.gt",
      "args": [
        "$n.nominalHourlyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeNominalDen",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveNominal",
        "$n.nominalHourlyCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawDropTenthsPct",
      "op": "math.mulDivRound",
      "args": [
        "$n.hourlyDropCents",
        {
          "int": "1000"
        },
        "$n.safeNominalDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "wageDropTenthsPct",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveNominal",
        "$n.rawDropTenthsPct",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "targetCents",
      "op": "math.mul",
      "args": [
        "$n.checkedTargetHourly",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "isTargetPositive",
      "op": "logic.gt",
      "args": [
        "$n.targetCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "twoTarget",
      "op": "math.mul",
      "args": [
        "$n.targetCents",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "twoTargetMinusOne",
      "op": "math.sub",
      "args": [
        "$n.twoTarget",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "posTargetNum",
      "op": "math.mul",
      "args": [
        "$n.twoTargetMinusOne",
        "$n.annualTotalCommittedUnits"
      ]
    },
    {
      "id": "zeroTargetNum",
      "op": "math.sub",
      "args": [
        {
          "int": "1"
        },
        "$n.annualTotalCommittedUnits"
      ]
    },
    {
      "id": "activeTargetNum",
      "op": "logic.if",
      "args": [
        "$n.isTargetPositive",
        "$n.posTargetNum",
        "$n.zeroTargetNum"
      ]
    },
    {
      "id": "minNetCents",
      "op": "math.divRound",
      "args": [
        "$n.activeTargetNum",
        {
          "int": "12000"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "rawReqAfterTaxCents",
      "op": "math.add",
      "args": [
        "$n.annualExpensesCents",
        "$n.minNetCents"
      ]
    },
    {
      "id": "reqAfterTaxCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawReqAfterTaxCents"
      ]
    },
    {
      "id": "needsPositiveGross",
      "op": "logic.gt",
      "args": [
        "$n.reqAfterTaxCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "reqAfterTaxTimes1000",
      "op": "math.mul",
      "args": [
        "$n.reqAfterTaxCents",
        {
          "int": "1000"
        }
      ]
    },
    {
      "id": "solverGrossNum",
      "op": "math.sub",
      "args": [
        "$n.reqAfterTaxTimes1000",
        {
          "int": "500"
        }
      ]
    },
    {
      "id": "solverGrossDen",
      "op": "math.mul",
      "args": [
        "$n.periodCentsFactor",
        "$n.retainTaxTenths"
      ]
    },
    {
      "id": "posRequiredGrossPay",
      "op": "math.divRound",
      "args": [
        "$n.solverGrossNum",
        "$n.solverGrossDen"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "requiredGrossPay",
      "op": "logic.if",
      "args": [
        "$n.needsPositiveGross",
        "$n.posRequiredGrossPay",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "grossPayDelta",
      "op": "math.sub",
      "args": [
        "$n.requiredGrossPay",
        "$n.checkedGrossPay"
      ]
    },
    {
      "id": "solvedAnnualGrossCents",
      "op": "math.mul",
      "args": [
        "$n.requiredGrossPay",
        "$n.periodCentsFactor"
      ]
    },
    {
      "id": "solvedAfterTaxCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.solvedAnnualGrossCents",
        "$n.retainTaxTenths",
        {
          "int": "1000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "solvedTrueNetCents",
      "op": "math.sub",
      "args": [
        "$n.solvedAfterTaxCents",
        "$n.annualExpensesCents"
      ]
    },
    {
      "id": "solvedTrueHourlyCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.solvedTrueNetCents",
        {
          "int": "6000"
        },
        "$n.annualTotalCommittedUnits"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "annualGrossCents",
      "ref": "$n.annualGrossCents",
      "type": "money"
    },
    {
      "id": "annualAfterTaxCents",
      "ref": "$n.annualAfterTaxCents",
      "type": "money"
    },
    {
      "id": "annualExpensesCents",
      "ref": "$n.annualExpensesCents",
      "type": "money"
    },
    {
      "id": "annualTrueNetCents",
      "ref": "$n.annualTrueNetCents",
      "type": "money"
    },
    {
      "id": "isNegativeNet",
      "ref": "$n.isNegativeNet",
      "type": "boolean"
    },
    {
      "id": "weeklyCommuteHoursTenths",
      "ref": "$n.weeklyCommuteHoursTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "h/wk"
    },
    {
      "id": "weeklyTotalHoursTenths",
      "ref": "$n.weeklyTotalHoursTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "h/wk"
    },
    {
      "id": "annualPaidHoursTenths",
      "ref": "$n.annualPaidHoursTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "h/yr"
    },
    {
      "id": "annualCommuteHoursTenths",
      "ref": "$n.annualCommuteHoursTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "h/yr"
    },
    {
      "id": "annualUnpaidExtraHoursTenths",
      "ref": "$n.annualUnpaidExtraHoursTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "h/yr"
    },
    {
      "id": "annualUnpaidHoursTenths",
      "ref": "$n.annualUnpaidHoursTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "h/yr"
    },
    {
      "id": "annualTotalHoursTenths",
      "ref": "$n.annualTotalHoursTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "h/yr"
    },
    {
      "id": "unpaidWorkdaysTenths",
      "ref": "$n.unpaidWorkdaysTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "days"
    },
    {
      "id": "nominalHourlyCents",
      "ref": "$n.nominalHourlyCents",
      "type": "money"
    },
    {
      "id": "afterTaxPaidHourlyCents",
      "ref": "$n.afterTaxPaidHourlyCents",
      "type": "money"
    },
    {
      "id": "trueHourlyCents",
      "ref": "$n.trueHourlyCents",
      "type": "money"
    },
    {
      "id": "trueHourlyWhole",
      "ref": "$n.trueHourlyWhole",
      "type": "integer",
      "unit": "/hr"
    },
    {
      "id": "hourlyDropCents",
      "ref": "$n.hourlyDropCents",
      "type": "money"
    },
    {
      "id": "wageDropTenthsPct",
      "ref": "$n.wageDropTenthsPct",
      "type": "decimal",
      "scale": 1,
      "unit": "%"
    },
    {
      "id": "requiredGrossPay",
      "ref": "$n.requiredGrossPay",
      "type": "integer"
    },
    {
      "id": "grossPayDelta",
      "ref": "$n.grossPayDelta",
      "type": "integer"
    },
    {
      "id": "solvedTrueHourlyCents",
      "ref": "$n.solvedTrueHourlyCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "trueHourlyCents",
          "nominalHourlyCents",
          "wageDropTenthsPct",
          "requiredGrossPay"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "RH-01-DEFAULT-HYBRID-OFFICE",
      "RH-02-ZERO-FRICTION-REMOTE-BASELINE",
      "RH-03-HEAVY-COMMUTE-GIG-FREELANCER",
      "RH-04-NEGATIVE-TRUE-NET-EARNINGS",
      "RH-05-EXACT-HALF-CENT-ROUNDING-EDGE",
      "RH-06-REVERSE-SOLVER-ROUNDTRIP-BOUNDARY",
      "RH-07-PERIOD-PARITY-MONTHLY-ANNUAL-WEEKLY",
      "RH-08-PHYSICAL-WEEK-168H-LIMIT"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field",
      "inverse"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
