import { parentPort, workerData } from "worker_threads";

function detectLevel(line) {
  if (line.includes("ERROR")) {
    return "error";
  }
  if (line.includes("WARNING") || line.includes("WARN")) {
    return "warn";
  }
  if (line.includes("INFO")) {
    return "info";
  }
  return null;
}

function analyzeBatch(lines, levels) {
  let errors = 0;
  let warnings = 0;
  let info = 0;

  const enabled = new Set((levels || []).map((level) => level.toLowerCase()));

  for (const line of lines) {
    const lineLevel = detectLevel(line);
    if (!lineLevel || !enabled.has(lineLevel)) {
      continue;
    }

    if (lineLevel === "error") {
      errors += 1;
    }
    if (lineLevel === "warn") {
      warnings += 1;
    }
    if (lineLevel === "info") {
      info += 1;
    }
  }

  return {
    processedLines: lines.length,
    errors,
    warnings,
    info,
  };
}

const result = analyzeBatch(workerData.lines || [], workerData.levels || []);
parentPort.postMessage(result);
