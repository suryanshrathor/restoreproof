import assert from "node:assert/strict";
import { test } from "node:test";
import { originalFiles, restoredFiles } from "../site/demo.mjs";
import {
  compareFolders, createReport, fingerprintFolder, folderEntries, readManifest,
} from "../site/restoreproof.mjs";

const entries = (contents) => Object.entries(contents).map(([path, value]) => ({ path, file: new Blob([value]) }));

test("fingerprints nested files in a stable order using SHA-256", async () => {
  const progress = [];
  const manifest = await fingerprintFolder(entries({ "z/file.txt": "abc", "a.txt": "" }),
    (current, total) => progress.push([current, total]));
  assert.deepEqual(progress, [[1, 2], [2, 2]]);
  assert.deepEqual(manifest.files.map((file) => file.path), ["a.txt", "z/file.txt"]);
  assert.deepEqual(manifest.files[1], {
    path: "z/file.txt", bytes: 3,
    sha256: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  });
  assert.deepEqual(readManifest(JSON.stringify(manifest)), manifest);
});

test("ignores the selected root folder name and preserves nested paths", () => {
  const file = { webkitRelativePath: "backup-2026/notes/club.txt" };
  assert.deepEqual(folderEntries([file]), [{ path: "notes/club.txt", file }]);
  assert.throws(() => folderEntries([{ webkitRelativePath: "" }]), /folder picker/);
  assert.throws(() => folderEntries([{ webkitRelativePath: "backup/../file.txt" }]), /folder picker/);
});

test("passes when every file matches regardless of selection order", async () => {
  const baseline = await fingerprintFolder(entries(originalFiles));
  const restore = await fingerprintFolder(entries(originalFiles).reverse());
  assert.deepEqual(compareFolders(baseline, restore), {
    passed: true,
    counts: { matched: 3, changed: 0, missing: 0, extra: 0 },
    differences: [],
  });
});

test("identifies missing, changed, and extra files in the synthetic drill", async () => {
  const baseline = await fingerprintFolder(entries(originalFiles));
  const restore = await fingerprintFolder(entries(restoredFiles));
  assert.deepEqual(compareFolders(baseline, restore), {
    passed: false,
    counts: { matched: 1, changed: 1, missing: 1, extra: 1 },
    differences: [
      { path: "finance/budget.csv", status: "changed" },
      { path: "notes/contacts.txt", status: "missing" },
      { path: "notes/restored-copy.txt", status: "extra" },
    ],
  });
});

test("detects changed bytes even when file sizes are identical", async () => {
  const baseline = await fingerprintFolder(entries({ "notes.txt": "cat" }));
  const restore = await fingerprintFolder(entries({ "notes.txt": "dog" }));
  assert.deepEqual(compareFolders(baseline, restore).counts, { matched: 0, changed: 1, missing: 0, extra: 0 });
});

test("classifies every baseline file as missing when the restore is empty", async () => {
  const baseline = await fingerprintFolder(entries(originalFiles));
  assert.deepEqual(compareFolders(baseline, { files: [] }).counts, { matched: 0, changed: 0, missing: 3, extra: 0 });
});

test("rejects corrupt, unsupported, unsafe and duplicate manifest entries", async () => {
  assert.throws(() => readManifest("{"), /valid RestoreProof/);
  assert.throws(() => readManifest('{"format":"other"}'), /created by RestoreProof/);
  const valid = await fingerprintFolder(entries({ "hello.txt": "abc" }));
  const [file] = valid.files;
  for (const invalid of [
    { ...file, path: "../outside" }, { ...file, path: "folder\\file" },
    { ...file, path: "/absolute" }, { ...file, path: "folder//file" },
    { ...file, bytes: -1 }, { ...file, bytes: 3.5 }, { ...file, sha256: "123" },
  ]) {
    assert.throws(() => readManifest(JSON.stringify({ ...valid, files: [invalid] })), /invalid file/);
  }
  assert.throws(() => readManifest(JSON.stringify({ ...valid, files: [file, file] })), /duplicate/);
  assert.throws(() => readManifest(JSON.stringify({ ...valid, files: [] })), /at least one file/);
});

test("returns a readable error for empty or unavailable folder contents", async () => {
  await assert.rejects(fingerprintFolder([]), /at least one file/);
  const unreadable = { arrayBuffer: async () => { throw new Error("disk error"); } };
  await assert.rejects(fingerprintFolder([{ path: "cloud-file.txt", file: unreadable }]), /Could not read cloud-file.txt/);
});

test("exports a report containing only the outcome, timestamp, and counts", async () => {
  const baseline = await fingerprintFolder(entries(originalFiles));
  const restore = await fingerprintFolder(entries(restoredFiles));
  const report = createReport(compareFolders(baseline, restore));
  assert.deepEqual(Object.keys(report), ["format", "checkedAt", "outcome", "counts"]);
  assert.equal(report.outcome, "review");
  assert.equal(createReport(compareFolders(baseline, baseline)).outcome, "pass");
});
