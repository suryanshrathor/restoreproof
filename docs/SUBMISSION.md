# GFG Build with Codex submission draft

### Project name

RestoreProof

### One-line description

Verify a restored backup folder against a saved fingerprint and see which files match, changed, are missing, or are extra.

### Problem and audience

A backup can report success while its restored files are incomplete or damaged. RestoreProof gives individuals, student clubs and small teams a simple way to check a restore before depending on it. It processes the selected files locally and can export a summary without file names or hashes.

### What I built

A browser-based restore check that creates a SHA-256 manifest of a known-good folder. After a restore, it compares the restored folder with the manifest and highlights path and content differences. The built-in sample drill demonstrates all four outcomes with fabricated files. The standalone release runs from a local static server with no API keys or dependency installation.

### How Codex helped

I used Codex to turn the problem into acceptance checks, implement the manifest and browser workflow, test matching and broken restores, review what the exported summary reveals, and prepare the release. GitHub Actions runs the project’s Node checks, and the evidence pack links the eight lifecycle stages to the relevant artifacts.

### Repository

[Public GitHub repository](https://github.com/suryanshrathor/restoreproof)

### Runnable release

Download the ZIP from the release, extract it, and follow the setup instructions. [Runnable v1.0.0 release](https://github.com/suryanshrathor/restoreproof/releases/tag/v1.0.0) · [Setup instructions](../README.md#run-the-release)

### Codex evidence

Use the lifecycle pack and screenshot as submission evidence. [Codex evidence pack](https://github.com/suryanshrathor/restoreproof/blob/main/docs/CODEX-EVIDENCE.md) · [Sample screenshot](sample-drill.png)

### Timeline

Project start recorded on 10 December 2026. Enter the actual GFG Codex workshop date and verify that the project start and submission fall inside the challenge window.

## 60-second demo script

| Time | Show | Say |
| --- | --- | --- |
| 0–10 sec | Open RestoreProof | A backup is only useful if the restored files are intact. RestoreProof lets you check that with a known-good folder. |
| 10–25 sec | Point to the original-folder and saved-manifest controls, then click **Try a sample drill** | Start by saving a manifest of the original files. Later, load it and select the restored folder. This sample runs both steps with fictional data. |
| 25–42 sec | Show the counters and review table | Here one file matches, the budget file changed, the contacts file is missing, and the restored copy contains an extra note. |
| 42–52 sec | Click **Download summary** | The summary records the result and counts without including file names or fingerprints. The selected files stay in the browser. |
| 52–60 sec | Show the README and evidence pack | The release runs locally. This evidence pack links the eight challenge stages to the implementation, tests, review and automation. |
