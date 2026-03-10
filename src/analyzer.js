import fs from "fs";
import path from "path";
import readline from "readline";
import { Worker } from "worker_threads";

const BATCH_SIZE = 2000;

async function runWorker(lines, levels) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(path.resolve("src/worker.js"), {
      workerData: { lines, levels },
    });

    worker.once("message", resolve);
    worker.once("error", reject);
    worker.once("exit", (code) => {
      if (code !== 0) {
        reject(new Error(`Worker exited with code ${code}`));
      }
    });
  });
}

function mergeCounts(target, result) {
  target.processedLines += result.processedLines;
  target.errors += result.errors;
  target.warnings += result.warnings;
  target.info += result.info;
}

export async function analyzeLog(filePath, options = {}) {
  if (!filePath) {
    throw new Error("Log file path is required.");
  }
  if (!fs.existsSync(filePath)) {
    throw new Error(`Log file not found: ${filePath}`);
  }

  const start = Date.now();
  const maxWorkers = Math.max(1, Number.parseInt(options.workers, 10) || 2);
  const levels =
    Array.isArray(options.levels) && options.levels.length > 0
      ? options.levels
      : ["error", "warn", "info"];
  const summary = {
    totalLines: 0,
    processedLines: 0,
    errors: 0,
    warnings: 0,
    info: 0,
    workersUsed: maxWorkers,
    levels,
    durationMs: 0,
  };

  const stream = fs.createReadStream(filePath, { encoding: "utf8" });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  const activeWorkers = new Set();
  let batch = [];

  const dispatch = async (lines) => {
    const task = runWorker(lines, levels).then((result) => {
      mergeCounts(summary, result);
    });

    activeWorkers.add(task);
    task.finally(() => activeWorkers.delete(task));

    if (activeWorkers.size >= maxWorkers) {
      await Promise.race(Array.from(activeWorkers));
    }
  };

  for await (const line of rl) {
    summary.totalLines += 1;
    batch.push(line);

    if (batch.length >= BATCH_SIZE) {
      await dispatch(batch);
      batch = [];
    }
  }

  if (batch.length > 0) {
    await dispatch(batch);
  }

  await Promise.all(Array.from(activeWorkers));
  summary.durationMs = Date.now() - start;

  return summary;
}
