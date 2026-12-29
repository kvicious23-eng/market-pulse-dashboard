# Hidden PowerShell launch — isolated candidate, 2026-12-29 KST

Console launch mechanics only; no price, retry, scheduling, queue, supplier, or competitor logic
change. Stage 3 shared cooldown is excluded. Original base c8751fb.
HOST user owns tasks and has task DACL full access without elevation. Eight task XML and SHA256
backups, original actions/SDDL, and Restore-TaskAction.ps1 are under
%LOCALAPPDATA%\MarketPulse\TaskLaunch-20261229. Restore only idle task Actions and verify exact XML.

V1 synthetic scheduler Stop left child alive, so Blue was rolled back at 13:08:51, exact original XML.
V2 uses GUI subsystem, CREATE_NO_WINDOW | CREATE_SUSPENDED, private job with KILL_ON_JOB_CLOSE
and SILENT_BREAKAWAY_OK, assigns before resume, waits and propagates real exit. HOST proof:
console handle 0; same interactive session 1, GUI HWND, exact cwd, args, exit 0/37; scheduler Stop
removed primary child; async child survived normal parent exit. V2 Blue applied 13:10:24; unchanged
non-Command XML/SDDL; four natural 13:11–13:14 completions exit 0; no console SHOW in their
execution intervals. Separate Windows Terminal show at 13:12:51 outside Blue runs; physical display
not directly observed. Ledger checkpoint advanced; blue-recovery.log is event/error-driven.

Three nested PowerShell launch paths use ProcessStartInfo UseShellExecute=false/CreateNoWindow=true,
returning original child PID/handle. Args, environment, wait, timeout, async dispatch and cleanup
retained. Browser launches unchanged. Fixture copy lists only include new dependency. New real
process test verifies console, PID, exit, cwd, environment and GUI session.
Commander Remote is excluded (resident, no restart). Source and remaining tasks not yet applied.
Re-registration by old installer scripts can overwrite local launcher Actions; inspect before any
re-registration. Source rollback by reverting narrow code commit; no reset of production history.
Natural next price slot and physical screen verification are separately required.