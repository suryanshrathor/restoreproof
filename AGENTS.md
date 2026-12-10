# Working on RestoreProof

RestoreProof is a static site with no build step. `site/restoreproof.mjs` owns the manifest, hashing and comparison logic. `site/app.mjs` binds that logic to the browser controls. `site/motion.mjs` uses the local GSAP build for optional entrance and results motion. `test/restoreproof.test.mjs` exercises the project with synthetic data.

- Run `node --test` from the repository root before proposing a change. Use Node.js 22 or later.
- Serve `site/` over localhost or HTTPS. Try the sample drill and confirm the displayed statuses after changing the browser interface.
- Keep file reads, hashes and comparisons in the browser. Preserve compatibility with existing versioned manifests or introduce a versioned migration.
- Keep summary exports free of file names, contents and hashes. Render user-controlled paths as text.
- Use fabricated files in tests, screenshots and submissions. Keep user manifests and restore summaries out of Git.
- Update the release instructions and the lifecycle evidence when behavior changes. Record the checks that actually ran.
