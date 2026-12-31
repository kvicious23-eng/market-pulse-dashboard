# Audit hardening and operating release procedure

## Release, tag and rollback
- Work from an exact clean HOST/main/origin baseline in an isolated worktree. Keep production data/history, task XML, browser registration, queue and budget intact. During protected slots only isolated development and read-only checks are permitted. Release after confirmed publication and existing maintenance/repository locks.
- Review the exact candidate diff and CI receipts (Windows/Ubuntu, strict data and offline artifacts). Never release a failing/unknown candidate. Use normal fast-forward push and HOST fast-forward. Never force push or reset production history.
- Following successful production CI, Pages, Cloudflare, Redwolf and live data comparison, create an annotated tag at the exact deployed code SHA: mp-release-YYYYMMDD-HHmm-shortSHA (KST). Verify tag points to the intended commit, then push only that tag. Record SHA, versions, native/activation state, CI and rollback baseline in PR.md and CURRENT_STATE.md. Documentation-only/data-only changes are not a new software release.
- If release is unsafe or fails: stop further activation, preserve logs/data, use the pre-release evidence. Revert only the audited code release commits in a new isolated branch on latest main (never revert intervening data/history), test the rollback candidate and apply in the approved safe window. Restore affected local hook configuration from the recorded old value; no browser or native rollback is required for an audit-only release. Verify publish and live data. Never force a collection or repeat a publication to demonstrate rollback.
- Do not delete a branch/worktree merely because git cherry returns no unique non-merge commits. After an isolated project ends, record exact SHA, CI run, incorporation decision and retained evidence; check worktree cleanliness, untracked artifacts, unique/merge commits and remote references. Remove only the confirmed clean disposable worktree and approved branch, never force removal. The 71 existing branches remain pending explicit approval.

## Installer provenance
All five legacy downloads are compatibility aliases of the current tracked INSTALL_WINDOWS_SCANNER.cmd.
They contain precisely that one file (wrapper SHA256 3DAC320BC1477C723BF78FC286CEA654298C9CFF1ED9D1E5B2BA7499111252AF at audit baseline).
They intentionally reference the existing main installer script; this is not a self-contained or immutable versioned offline installer. Existing link paths are kept. Test archive contents, never run installation as a regression fixture.

## Structure proposals, approval required before implementation
1. Documentation: CURRENT_STATE.md is the canonical current operating summary; PROJECT_RULES.md retains policies, AGENTS.md agent instructions, CHANGELOG.md chronological release deltas, QA_CHECKLIST.md test status, INCIDENT_HISTORY.md incidents and PR.md release index. Link to exact canonical evidence/commit rather than copying the same narrative six times. Preserve prior sections; migrate in an isolated docs-only review. No consolidation performed.
2. Price background.js: first characterize exact message/alarms/tab lifecycle contracts and capture existing LF/CRLF fixture results. Extract pure functions for access classification, Retry-After and pricing normalization; then state/receipt/queue adapters; finally browser I/O and owned-tab coordinator. Keep MV3 entry point, ID, manifest, storage keys and messages stable. One extraction per commit, parity tests with representative own 15 targets, historical 16, HP competition, rejection/unattempted, cooldown and publication receipts, restart/adoption, LF/CRLF and Windows/Ubuntu. Do not change timing, browser registration or collection semantics.
3. Paths: 20 code/CMD files currently contain the C:\MarketPulse literal (not the older count 16). Put default install root in one documented config/resolver, inject RepoPath via validated parameters, use script-relative resolution where possible, retain explicit current default and fail closed on invalid/missing root. CMD bootstrap needs an independent minimal resolver. Test alternate path with spaces and Korean characters, PS5.1, scheduler arguments, mutex/resource identity, upgrade and rollback in synthetic folders. No runtime path changes now.

## Extension permission inventory (static source)
Price 1.9.94:
- alarms: background.js, maintenance.js.
- debugger: background.js accessibility tree/DOMSnapshot and controlled input; not unused.
- downloads: background.js, checkout-diagnostics.js, common-primary.js, competitor workers, primary/fallback, maintenance, owned-window-launch and worker-probe.
- nativeMessaging: shared-price-cooldown.js and maintenance.js.
- scripting: background.js.
- storage: background.js, competitor-worker.js, owned-window-launch.js.
- tabs: background.js, primary/fallback, competitor workers, maintenance, owned-anchor/window-launch, worker-probe.
- webRequest: background.js (completion, redirects, errors) and checkout-diagnostics.js.
Supplier 0.1.43:
- alarms, tabs, downloads: background.js and maintenance.js.
- scripting and nativeMessaging: background.js.
- storage: background.js and options.js.
Every listed permission has a static API reference; no removal candidate conclusively unused. Host permissions separately scope URLs (3 price, 2 Supplier). Static references do not prove runtime necessity; removal requires actual call-path and regression review. No manifest or ID changes.

## Manual push and data gate
Production scripted push paths: competitor-phase.ps1, import-extension-results.ps1 (two paths), supplier-daily.ps1, and market-pulse.yml dispatch. Prepare-PricePublicationCommit records the staged tree and local history hashes in a recovery journal; it does not itself run strict data validation. Imports/merges have their own domain checks, but strict validation before each scripted push was not established. Dispatch explicitly validates before commit/pull/push; rebase creates a stale-validation window. GitHub public branch API at 18:23 KST returned protected=false for main at 0732995dad30ad968393fb543fd13200eb63d5b3. Direct authorized pushes can reach main without the local hook; separate repository rulesets and bypass lists were not inspected. The publication classifier gates build/deploy and strict data validation after push, not necessarily Git object acceptance. A local pre-push secret hook is not branch protection. Recommend a separately approved server-side required strict data check + narrowly designed automated writer policy, and exact post-rebase validation. Do not change collection/publish workflow semantics or branch rules in this audit.