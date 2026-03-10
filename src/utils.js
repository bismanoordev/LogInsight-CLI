import os from "os";

export function parseCLIArgs(argv) {
  const args = argv.slice(2);
  const options = {
    filePath: null,
    workers: Math.max(1, Math.floor(os.cpus().length / 2)),
    json: false,
    levels: ["error", "warn", "info"],
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];

    if (!arg.startsWith("-") && !options.filePath) {
      options.filePath = arg;
      continue;
    }

    if (arg === "--workers" || arg === "-w") {
      const value = Number.parseInt(args[i + 1], 10);
      if (Number.isFinite(value) && value > 0) {
        options.workers = value;
      }
      i += 1;
      continue;
    }

    if (arg === "--json") {
      options.json = true;
      continue;
    }

    if (arg === "--level" || arg === "-l") {
      const value = args[i + 1] || "";
      const parsedLevels = value
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);

      const allowed = new Set(["error", "warn", "warning", "info"]);
      const normalized = parsedLevels
        .filter((item) => allowed.has(item))
        .map((item) => (item === "warning" ? "warn" : item));

      if (normalized.length > 0) {
        options.levels = Array.from(new Set(normalized));
      }

      i += 1;
    }
  }

  return options;
}

export function printHelp() {
  console.log("LogInsight CLI");
  console.log(
    "Usage: loginsight <file> [--workers <number>] [--level <list>] [--json]",
  );
  console.log("Levels: error,warn,info");
  console.log(
    "Example: loginsight logs/sample.log --workers 4 --level error,warn",
  );
}

export function printPrettyReport(report) {
  console.log("\nLogInsight Report");
  console.log("-----------------");
  console.log(`Levels: ${report.levels.join(",")}`);
  console.log(`Total Lines: ${report.totalLines}`);
  console.log(`Processed Lines: ${report.processedLines}`);
  console.log(`Errors: ${report.errors}`);
  console.log(`Warnings: ${report.warnings}`);
  console.log(`Info: ${report.info}`);
  console.log(`Worker Threads Used: ${report.workersUsed}`);
  console.log(`Duration: ${report.durationMs}ms\n`);
}
