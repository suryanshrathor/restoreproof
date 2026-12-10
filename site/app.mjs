import { originalFiles, restoredFiles } from "./demo.mjs";
import { compareFolders, createReport, fingerprintFolder, folderEntries, readManifest } from "./restoreproof.mjs";

const get = (id) => document.getElementById(id);
const activity = get("activity");
const error = get("error");
const results = get("results");
const restoreControls = [get("pick-restored"), get("empty-restore")];
const controls = [get("demo"), get("pick-original"), get("pick-manifest"), ...restoreControls];
let baseline;
let result;

function download(filename, value) {
  const data = new Blob([JSON.stringify(value, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function progress(message) {
  activity.hidden = false;
  activity.textContent = message;
}

async function scan(entries, label) {
  progress(`${label} · ${entries.length} files`);
  return fingerprintFolder(entries, (done, total) => progress(`${label} · ${done} of ${total} files`));
}

async function runTask(task) {
  error.hidden = true;
  controls.forEach((control) => { control.disabled = true; });
  try {
    await task();
  } catch (cause) {
    error.textContent = cause instanceof Error ? cause.message : "The restore check could not finish. Try again.";
    error.hidden = false;
  } finally {
    activity.hidden = true;
    controls.forEach((control) => { control.disabled = false; });
    restoreControls.forEach((control) => { control.disabled = !baseline; });
  }
}

function usePicker(buttonId, inputId, handleFiles) {
  const input = get(inputId);
  get(buttonId).addEventListener("click", () => input.click());
  input.addEventListener("change", () => {
    const files = Array.from(input.files);
    input.value = "";
    if (files.length) runTask(() => handleFiles(files));
  });
}

function resetResult() {
  result = undefined;
  results.hidden = true;
  get("restore-status").textContent = "Ready to compare.";
}

function setBaseline(manifest, label) {
  baseline = manifest;
  const count = manifest.files.length;
  get("baseline-status").textContent = `${label} · ${count} ${count === 1 ? "file" : "files"}`;
  get("save-manifest").hidden = false;
  get("manifest-note").hidden = false;
  resetResult();
}

function showResult(restored, demo = false) {
  result = compareFolders(baseline, restored);
  const verdict = get("verdict");
  verdict.dataset.pass = String(result.passed);
  verdict.textContent = result.passed ? "Passed" : "Needs review";
  get("result-title").textContent = demo ? "Sample drill results" : "Restore check results";
  get("result-description").textContent = result.passed
    ? "Every file matches the baseline."
    : "Review the differences before relying on this restore.";
  get("restore-status").textContent = `${restored.files.length} restored ${restored.files.length === 1 ? "file" : "files"} checked.`;

  for (const [status, count] of Object.entries(result.counts)) {
    get(`count-${status}`).textContent = String(count);
  }

  const rows = document.createDocumentFragment();
  for (const { path, status } of result.differences) {
    const row = document.createElement("tr");
    row.insertCell().textContent = path;
    row.insertCell().textContent = status;
    rows.append(row);
  }
  get("differences").replaceChildren(rows);
  get("difference-panel").hidden = result.passed;
  results.hidden = false;
  get("result-title").focus({ preventScroll: true });
}

usePicker("pick-original", "original", async (files) => {
  setBaseline(await scan(folderEntries(files), "Fingerprinting originals"), "Original folder");
});
usePicker("pick-manifest", "manifest", async ([file]) => {
  setBaseline(readManifest(await file.text()), "Saved baseline");
});
usePicker("pick-restored", "restored", async (files) => {
  resetResult();
  showResult(await scan(folderEntries(files), "Fingerprinting restored files"));
});
get("empty-restore").addEventListener("click", () => showResult({ files: [] }));
get("save-manifest").addEventListener("click", () => download("restoreproof-manifest.json", baseline));
get("save-report").addEventListener("click", () => download("restoreproof-summary.json", createReport(result)));

get("demo").addEventListener("click", () => runTask(async () => {
  const sampleEntries = (files) => Object.entries(files).map(([path, text]) => ({ path, file: new Blob([text]) }));
  const original = await scan(sampleEntries(originalFiles), "Fingerprinting sample originals");
  const restored = await scan(sampleEntries(restoredFiles), "Fingerprinting sample restore");
  setBaseline(original, "Sample baseline");
  showResult(restored, true);
}));
