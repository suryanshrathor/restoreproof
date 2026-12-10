import "./spotlight.mjs";
import { originalFiles, restoredFiles } from "./demo.mjs";
import { clearResultMotion, revealResultMotion } from "./motion.mjs";
import { compareFolders, createReport, fingerprintFolder, folderEntries, readManifest } from "./restoreproof.mjs";

const get = (id) => document.getElementById(id);
const activity = get("activity");
const activityLabel = get("activity-label");
const activityCount = get("activity-count");
const activityProgress = get("activity-progress");
const error = get("error");
const results = get("results");
const filterButtons = Array.from(get("filters").querySelectorAll("button"));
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

function updateProgress(done, total) {
  const count = `${done} of ${total} ${total === 1 ? "file" : "files"}`;
  activityCount.textContent = count;
  activityProgress.setAttribute("aria-valuenow", String(done));
  activityProgress.setAttribute("aria-valuetext", count);
  activityProgress.style.setProperty("--progress", String(total ? done / total : 0));
}

async function scan(entries, label) {
  activityLabel.textContent = label;
  activityProgress.setAttribute("aria-valuemax", String(entries.length || 1));
  updateProgress(0, entries.length);
  activity.hidden = false;
  return fingerprintFolder(entries, updateProgress);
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
  clearResultMotion();
  result = undefined;
  results.hidden = true;
  get("restore-status").textContent = "Ready to compare.";
  get("restore-status").dataset.ready = "true";
}

function setBaseline(manifest, label) {
  baseline = manifest;
  const count = manifest.files.length;
  get("baseline-status").textContent = `${label} · ${count} ${count === 1 ? "file" : "files"}`;
  get("baseline-status").dataset.ready = "true";
  get("save-manifest").hidden = false;
  get("manifest-note").hidden = false;
  resetResult();
}

function renderDifferences(filter) {
  const files = filter === "all" ? result.differences : result.differences.filter(({ status }) => status === filter);
  const rows = document.createDocumentFragment();
  for (const { path, status } of files) {
    const row = document.createElement("tr");
    row.insertCell().textContent = path;
    const badge = document.createElement("span");
    badge.className = `status status-${status}`;
    badge.textContent = status;
    row.insertCell().append(badge);
    rows.append(row);
  }
  get("differences").replaceChildren(rows);
  get("difference-count").textContent = `${files.length} ${files.length === 1 ? "file" : "files"} shown.`;
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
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
  for (const button of filterButtons) {
    button.disabled = result.counts[button.dataset.filter] === 0;
  }
  renderDifferences("all");
  get("difference-panel").hidden = result.passed;
  results.hidden = false;
  results.scrollIntoView({ block: "nearest", behavior: "instant" });
  get("result-title").focus({ preventScroll: true });
  revealResultMotion(results, !result.passed);
}

for (const button of filterButtons) {
  button.addEventListener("click", () => renderDifferences(button.dataset.filter));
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
get("empty-restore").addEventListener("click", () => runTask(() => showResult({ files: [] })));
get("save-manifest").addEventListener("click", () => download("restoreproof-manifest.json", baseline));
get("save-report").addEventListener("click", () => download("restoreproof-summary.json", createReport(result)));

get("demo").addEventListener("click", () => runTask(async () => {
  const sampleEntries = (files) => Object.entries(files).map(([path, text]) => ({ path, file: new Blob([text]) }));
  const original = await scan(sampleEntries(originalFiles), "Fingerprinting sample originals");
  const restored = await scan(sampleEntries(restoredFiles), "Fingerprinting sample restore");
  setBaseline(original, "Sample baseline");
  showResult(restored, true);
}));
