# Local secret push guard

Install only after the validated release is present: git config --local core.hooksPath .githooks.
Verify with git config --get core.hooksPath. Git for Windows and Node are required.
The hook reviews new commits (including intermediate commits) and blocks sensitive filenames
and recognizable private-key/token/literal credential patterns. It never prints captured values.
For a confirmed false positive only, set MP_SECRET_SCAN_ALLOW to the exact 64-character finding ID
and MP_SECRET_SCAN_REASON to a non-secret explanation of at least 12 characters for that one push;
unset both immediately afterward. Review the actual content locally first. Never bypass a real finding.
This is a local safety net, not a remote enforcement or comprehensive secret scanner. Binary archive
contents, unsupported formats and other clients require independent review. Existing tracked files
are not removed by gitignore. Never use git add -f for credential or original Supplier files.