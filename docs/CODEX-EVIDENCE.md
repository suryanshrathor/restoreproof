# RestoreProof Codex evidence pack

Build with Codex One-Month Challenge · GeeksforGeeks

The project began on 10 December 2026. The challenge workshop date is pending participant confirmation. RestoreProof was created in a separate Git repository inside the workspace. Its history starts with its own project brief, and its source is independent of the earlier APIForge project in the parent workspace.

| Stage | Work recorded | Evidence |
| --- | --- | --- |
| Understand | Defined the failure a restore drill should catch. A completed backup job can still leave missing or altered files after a restore. Chose local folder verification for individuals and small teams. | [Project brief](PLAN.md) |
| Plan | Defined the baseline, restore comparison, four file outcomes, redacted summary and criteria for a passing drill. | [Acceptance checks](PLAN.md) |
| Build | Implemented SHA-256 fingerprints, versioned manifests, a comparison engine and a static browser interface with a synthetic drill. | [Core module](../site/restoreproof.mjs) · [Browser workflow](../site/app.mjs) |
| Test | Ran nine Node tests and a Chromium browser smoke test. The browser check covered folder selection, saved manifest reload, matching and empty restores, invalid manifest handling, summary export and a 375 px layout. | [Test suite](../test/restoreproof.test.mjs) · [Chrome screenshot](sample-drill.png) |
| Review | Checked the exported summary for paths and hashes, rejected malformed manifest entries, checked same-size edits and watched the browser request log for external requests. The sample and file-picker flows made zero external requests during the smoke test. | [Manifest and report logic](../site/restoreproof.mjs) · [Browser content policy](../site/index.html) |
| Document | Wrote project setup, a reproducible demo, a submission draft and repository instructions for future Codex sessions. | [README](../README.md) · [AGENTS.md](../AGENTS.md) · [Submission draft](SUBMISSION.md) |
| Ship | Published version 1.0.0 with a downloadable source ZIP. Verified the release locally with the sample drill. | [Public release](https://github.com/suryanshrathor/restoreproof/releases/tag/v1.0.0) · [Release setup](../README.md#run-the-release) · [Sample drill screenshot](sample-drill.png) |
| Automate | Added GitHub Actions checks for syntax and the Node test suite. Both checks passed on GitHub and locally. | [Checks workflow](../.github/workflows/checks.yml) · [Passing GitHub Actions run](https://github.com/suryanshrathor/restoreproof/actions/runs/48498523640) |

## Codex capabilities and models used

| Item | Recorded use |
| --- | --- |
| GPT-6-based Codex | Used in the challenge session to inspect the workspace, turn the brief into acceptance checks, edit source and tests, run commands, review privacy behavior, and package the release. The exact model variant was unavailable in the session metadata. |
| Workspace editing and terminal | Authored the static site and documentation, ran Node's test runner, and used Git to record the project milestones. |
| Browser verification | Ran a headless Chrome smoke test with Playwright against a loopback server and captured the visible sample result. |
| Runtime | RestoreProof uses Web Crypto SHA-256 and deterministic JavaScript comparisons. It requires no model, account or API key. |

## Verification snapshot

- `node --check site/app.mjs` passed.
- `node --test` passed all nine cases.
- Chrome produced the four expected sample counts. A real synthetic folder uploaded through the browser picker passed after reloading its saved manifest. Checking an empty restore produced a missing-file result.
- The downloaded summary contained only the report format, timestamp, outcome and counts.
- The synthetic drill supplied the only file content used for the screenshot. Browser smoke fixtures and their downloaded manifests were generated in a temporary directory.

## Post-submission updates

The v1.1 design added a spotlight adapted from React Bits and filters for changed, missing and extra files. The v1.2 update used the GSAP Core, Timeline and Performance skills to sequence page and results motion. It also added a progress bar that counts completed file fingerprints. Browser checks covered live reduced-motion changes, accessible scan progress, folder selection, summary export and the verifier with GSAP unavailable. [React Bits Spotlight Card](https://reactbits.dev/components/spotlight-card) · [Official GSAP skills](https://github.com/greensock/gsap-skills)
