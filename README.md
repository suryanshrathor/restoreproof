# RestoreProof

RestoreProof checks whether a restored folder matches a saved fingerprint of the original. It uses SHA-256 to find changes even when files have the same size. It runs from a static server with no package installation and processes files on the device.

## Run the release

Extract the source ZIP or clone the repository. From the project directory, run the following with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open [localhost:8000](http://localhost:8000) in a current desktop browser with folder selection support and choose **Try a sample drill**. The result shows one matched, one changed, one missing and one extra file. You can also serve the `site/` directory from any HTTPS static host.

## Verify your own restore

1. Choose a known-good original folder and select **Save manifest**. Store the manifest separately from the backup being tested.
2. After the restore, open RestoreProof and select **Load saved manifest**. Choose the manifest from step 1.
3. Choose the restored folder. Its root can have a different name, but the paths inside it are compared exactly. Use **Check as empty** when the restore produced no files.
4. Review any differences and download a JSON summary for the drill record. A passing drill requires every file to match and no unexpected files.

Selected files are read and hashed in the browser. A saved manifest contains relative paths, sizes and SHA-256 hashes. The exported summary contains only counts, the outcome and the report timestamp. RestoreProof checks file contents and paths. Empty directories, permissions and timestamps are outside the check. Hashing reads one file into memory at a time, so very large files can exceed browser memory.

## Tests and challenge materials

With Node.js 22 or later, run `node --test` from the project directory. The GitHub Actions workflow runs a syntax check and the same tests on pushes to `main` and on pull requests.

The verifier cards use a pointer-local spotlight adapted from React Bits for this static site. It respects reduced-motion settings and runs without a framework or a remote script. [Spotlight Card](https://reactbits.dev/components/spotlight-card) · [React Bits license notice](site/REACT-BITS-LICENSE.md)

RestoreProof includes the official GSAP 3.15.1 browser build for the intro and results. The timelines use transforms and opacity, and `gsap.matchMedia()` disables them when reduced motion is enabled. [GSAP standard license](https://gsap.com/standard-license/) · [GSAP skills](https://github.com/greensock/gsap-skills)

- [Codex lifecycle evidence](docs/CODEX-EVIDENCE.md)
- [Submission form draft and demo script](docs/SUBMISSION.md)
- [Project brief and acceptance checks](docs/PLAN.md)
- [Screenshot of the synthetic drill](docs/sample-drill.png)
