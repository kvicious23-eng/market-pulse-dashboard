# Market Pulse system audit — 2026-12-26 KST

## Scope and evidence boundary
Read-only operating review, source inventory, major entry points and state transitions, task policy, actual prior run/CI/publication receipts, and isolated fault injection. This is not an assertion that every line of every module or every external service behavior has been proved. Candidate base c6b774d2d587aa4df7661eaeb3049ee5ae6a193e, HOST/main/tracking clean at 19:42. Price runtime 1.9.91, Supplier 0.1.38; no extension changes in this audit candidate.

| Domain | Audit observation | Control / next proof |
|---|---|---|
| Schedule and ownership | Windows 07/12/15/20 price; backup uploads +30; Blue poll 07–23; Supplier morning and 11/14/18 batch. 07/15 competing models. Existing IgnoreNew / ownership / budgets retained. | Read actual task status + transaction + next slot before operation; do not infer complete from elapsed deadline. |
| Browser and identity | Chrome/Whale/ordinary Edge, canonical 16 identities. 1.9.91 fresh three worker receipt 18:04:55. Earlier Edge development mode restoration verified; toggle cause unknown. | No PID/IID/VID or registered URL rewrite, no profile injection, no authentication bypass. |
| Price validation | Product/checkout price and coupon/card arithmetic, access-blocked vs sold-out vs unverified; source hash, canonical identifiers and evidence required. | Never promote review-needed to verified; do not infer inventory from null. |
| Supplier | Existing daily CSV completeness, same-day duplicate guard, queue/attempt limits, repository lock. 18:00 duplicate skip. | Supplier metric and SKU exceptions distinct from price; publication success is not a new CSV. |
| Competitors | 18:10–18:12 manual independent request 4/4 attempted; 3 HTTP403, 1 checkout login redirect. 0 verified final prices; original queue/budget hashes unchanged. | Old slot/nonce lineage retained, no force repeat; next natural 07:00 separate. |
| Upload and recovery | Completion dispatch and backup use supervisor/repository locking; Blue ledger/competitor phases have bounded budgets and lineage. | Diagnostic writes must never become business failure or suppress independent recovery. |
| Publication | Result 60c663c actual CI 51926559233, CF 51926946226, Redwolf 51926946340 success; 18:19:51 8/8 HTTP200 + 16 exact payloads under documented projection. | Verify commit-specific CI and actual latest payload, not HTTP200 alone. |
| Documentation | PROJECT_RULES current-version line lagged one release, CURRENT_STATE older table used current-style heading. | Correct version; explicitly label dated historical table; preserve historic receipts. |

## Reproduced software defects and isolated fixes
1. **High: shared upload log can prevent importer entirely.** Existing Add-Content executes under Stop and transcript shares same file. Real exclusive lock fixture before change PID11320 exit 1, importer runs 0. After isolation/fallback PID23392: success runs exactly once exit 0, synthetic importer failure runs once exit 1, unavailable transcript still runs once exit 0. Stable per-process fallback file; distinct transcript; stderr last fallback; no alteration to transaction, budgets or actual exit semantics.
2. **High: Supplier publication log failure enters business failure handler.** PID13596 actual exclusive lock before fix: exit 1 / failed / attempts 1 / publishes 0. Source also writes log after durable published state, which can enter failed handler. PID25248 after fix: exit 0 / published / attempts 1 / publishes 1. Blue fixture simultaneously verifies completion error + unavailable shared log does not suppress independent ledger (exit 0, ledgerRuns 1). This is controlled fixture evidence, not a claim that all historical failures had this cause.
3. **Related risk:** common primary, scheduled scan, Blue recovery, competitor error, Supplier batch and Supplier resume had similar diagnostic Add-Content paths. Use shared non-fatal diagnostic function in scan-recovery.ps1; normal journal/state writes remain fail-closed. Tests added to actual Windows CI sequence. No worker version change, collection rules, price calculation, data, credentials, schedules or retries changed.

## Risk register / open evidence
- **High external dependency:** 403 and login redirects, option-route mismatch. Observed outcomes and identity checks are evidence; server-side cause remains unknown. Preserve access restrictions and verify only naturally eligible sessions. Do not automate repeated requests.
- **High publication coupling:** upstream Windows gate can block Pages and downstream CF/Redwolf; actual receipts and recovery lineage protect correctness. Monitor failures independently, not merely task exit.
- **Medium test reliability:** prior test-git-diagnostics child silent exit (unchanged code), complete direct workflow pass previously; don't weaken assertions or change production Git based on speculation.
- **Medium diagnostic lifecycle:** fallback logs/transcripts are local ignored reports. Assess retention/volume and Commander log rotation separately; do not mutate live remote support or delete forensic records.
- **Review publication scope:** internal Pages artifact path is repository root, external build has explicit projection. Actual exposure of any unintended tracked file not established. Inventory intended public install assets and verify actual site before changing allowlist. Do not assume secrets exposed.
- **Lifecycle rule:** classify observed, reproduced, fixed candidate, deployed, natural verified separately; target regressions and actual CI required. No force push, no old queue/budget edits, no forced collection, no disabling Edge developer mode. Three-lock safe window and normal FF if qualified. If base changes, validate data-only delta, preserve and reapply/retest.

## Candidate status (19:48)
Targeted fixtures above passed; full LF/CRLF, parser/BOM and exact Windows workflow regression initiated PID21980, result pending. No production change or deployment yet. 20:00 regular price protected. Final status must be updated with actual exit, commit, CI and site evidence when available.
