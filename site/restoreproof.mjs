export const MANIFEST_FORMAT = "restoreproof-manifest/v1";

const comparePaths = (a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);

function validPath(path) {
  return typeof path === "string" && !/[\\\u0000-\u001f\u007f]/u.test(path) &&
    path.split("/").every((part) => part && part !== "." && part !== "..");
}

function validateEntries(files) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error("A manifest must contain at least one file.");
  }

  const paths = new Set();
  return files.map((file) => {
    if (!file || !validPath(file.path) || !Number.isSafeInteger(file.bytes) || file.bytes < 0 ||
        typeof file.sha256 !== "string" || !/^[a-f0-9]{64}$/u.test(file.sha256)) {
      throw new Error("The manifest contains an invalid file entry.");
    }
    if (paths.has(file.path)) {
      throw new Error("The folder or manifest contains duplicate file paths.");
    }
    paths.add(file.path);
    return { path: file.path, bytes: file.bytes, sha256: file.sha256 };
  }).sort(comparePaths);
}

export function readManifest(text) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("Choose a valid RestoreProof manifest JSON file.");
  }
  if (!value || value.format !== MANIFEST_FORMAT ||
      typeof value.createdAt !== "string" || !Number.isFinite(Date.parse(value.createdAt))) {
    throw new Error("Choose a manifest created by RestoreProof.");
  }
  return { format: MANIFEST_FORMAT, createdAt: value.createdAt, files: validateEntries(value.files) };
}

export function folderEntries(fileList) {
  return Array.from(fileList, (file) => {
    const relativePath = file.webkitRelativePath;
    const separator = relativePath.indexOf("/");
    if (separator < 1 || !validPath(relativePath)) {
      throw new Error("Select a folder with the folder picker.");
    }
    return { path: relativePath.slice(separator + 1), file };
  });
}

export async function fingerprintFolder(entries, onProgress = () => {}) {
  if (!entries.length) {
    throw new Error("Choose a folder containing at least one file.");
  }
  if (!globalThis.crypto?.subtle) {
    throw new Error("Open RestoreProof over HTTPS or localhost to fingerprint a folder.");
  }

  const files = [];
  for (const { path, file } of entries) {
    let buffer;
    try {
      buffer = await file.arrayBuffer();
    } catch {
      throw new Error(`Could not read ${path}. Check that the file is available and try again.`);
    }
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    const sha256 = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    files.push({ path, bytes: buffer.byteLength, sha256 });
    onProgress(files.length, entries.length);
  }

  return { format: MANIFEST_FORMAT, createdAt: new Date().toISOString(), files: validateEntries(files) };
}

export function compareFolders(baseline, restored) {
  const remaining = new Map(restored.files.map((file) => [file.path, file]));
  const counts = { matched: 0, changed: 0, missing: 0, extra: 0 };
  const differences = [];

  for (const expected of baseline.files) {
    const actual = remaining.get(expected.path);
    const status = !actual ? "missing" :
      expected.sha256 === actual.sha256 && expected.bytes === actual.bytes ? "matched" : "changed";
    counts[status]++;
    if (status !== "matched") differences.push({ path: expected.path, status });
    remaining.delete(expected.path);
  }
  for (const path of remaining.keys()) {
    counts.extra++;
    differences.push({ path, status: "extra" });
  }

  return {
    passed: differences.length === 0,
    counts,
    differences: differences.sort(comparePaths),
  };
}

export function createReport(result) {
  return {
    format: "restoreproof-report/v1",
    checkedAt: new Date().toISOString(),
    outcome: result.passed ? "pass" : "review",
    counts: { ...result.counts },
  };
}
