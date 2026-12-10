# RestoreProof project brief

People commonly check that a backup job finished and only discover a broken restore when they need a file. RestoreProof gives a student club, volunteer group or individual a simple restore drill they can repeat without uploading private files.

1. Save a baseline from a known-good folder. The manifest records each relative path, byte count and SHA-256 fingerprint.
2. Load the baseline and select the restored copy. Categorize files as matched, changed, missing or extra and show the exact exceptions.
3. Download a summary for the drill record. Keep identifying paths and hashes in the baseline file only.
4. Ship a dependency-free static release that works from localhost, plus a synthetic sample anyone can try immediately.

A sample drill succeeds as a demo when it shows one file in each category. A perfect drill passes when every expected file matches and no extras are present. An explicitly empty restore shows every baseline entry as missing. Automated tests should cover the known hash, manifest validation, counts and summary privacy.

The tool checks ordinary file paths and contents. It does not perform backups, establish that the original baseline was trustworthy, or verify empty directories, permissions or timestamps.
