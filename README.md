# Real Hourly (`real-hourly`)

Offline, 18-language, currency-agnostic **True Effective Hourly Wage & Target Gross Pay Solver** built on `calculator-kit` exact `BigInt` integer/rational arithmetic.

## Highlights

- **True Effective Hourly Wage**: Deducts effective tax/withholding percentage and annual work-related expenses (transit, fuel, lunches, wardrobe, gear), then divides by total committed hours (paid contract hours + round-trip commuting + unpaid overtime/prep/admin).
- **Exact Reverse Target Gross Solver**: Closed-form discrete inverse solver finding the exact minimum gross pay (monthly, annual, or weekly) required to reach any target real hourly wage under `HALF_UP` cent rounding.
- **Physical 168-Hour Week Guard & Default-Deny Privacy**: Automatically retracts outputs and actions if committed weekly hours exceed `168.0 h/wk`, and omits personal figures from shared links unless explicitly opted in.
- **100% Offline & Portable**: Zero network dependencies, installable PWA + downloadable single-file `offline.html`, UTF-8 BOM CSV export, and clean single-column A4 `@media print` report.

## Verification

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/verify-calc-app.mjs real-hourly --smoke
```

## License

MIT License · © 2026 TaiOne
