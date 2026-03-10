# LogInsight CLI

LogInsight CLI is a practical Node.js command-line tool for analyzing large server logs.

It demonstrates:

- V8 running JavaScript logic efficiently
- Event Loop handling non-blocking file streaming
- Worker Threads offloading CPU-heavy analysis batches

## Why This Project

This tool simulates a production-style log analysis workflow where:

- log files are read using streaming APIs instead of loading entire files in memory
- analysis work is distributed to worker threads to keep the main thread responsive
- developers get a fast summary of `ERROR`, `WARNING`, and `INFO` entries

## Install And Use

```bash
npm install
npm link
loginsight logs/sample.log --workers 4
loginsight logs/sample.log --level error,warn
```

## Commands

```bash
# Pretty report
node bin/loginsight.js logs/sample.log

# JSON report
node bin/loginsight.js logs/sample.log --json

# Custom worker thread count
node bin/loginsight.js logs/sample.log --workers 2

# Only error and warning entries
node bin/loginsight.js logs/sample.log --level error,warn
```

## Sample Output

- Total lines
- Processed lines
- Error count
- Warning count
- Info count
- Worker threads used
- Total analysis time
