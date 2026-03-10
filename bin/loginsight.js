#!/usr/bin/env node

import { analyzeLog } from "../src/analyzer.js";
import { parseCLIArgs, printHelp, printPrettyReport } from "../src/utils.js";

const { filePath, workers, json, levels } = parseCLIArgs(process.argv);

if (!filePath || filePath === "--help" || filePath === "-h") {
  printHelp();
  process.exit(1);
}

try {
  const report = await analyzeLog(filePath, { workers, levels });
  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printPrettyReport(report);
  }
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
