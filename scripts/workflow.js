/**
 * Claude Code automation workflow (User Story 4).
 *
 * Orchestrates: build -> run app -> run Playwright tests -> report to Jira.
 *
 * The "self-fix" step described in the spec is performed by Claude Code itself,
 * not by this script (a static script cannot understand or repair arbitrary
 * application bugs). This script provides the two checkpoints Claude drives:
 *
 *   node workflow.js test [storyKey]
 *     Runs the Playwright suite once. Exit code 0 = pass, 1 = fail.
 *     On fail, writes structured failure details to reports/last-failure.json
 *     for Claude to read, analyze, and fix.
 *
 *   node workflow.js report <pass|fail> <storyKey>
 *     After Claude's fix-and-retry loop concludes, call this to either mark
 *     the Jira story Done (pass) or file a deduplicated Jira bug (fail) using
 *     the failure details captured by the most recent failing run.
 *
 * Typical Claude-driven loop for one Jira ticket:
 *   1. node workflow.js test <STORY-KEY>
 *   2. If it exits 1: Claude reads reports/last-failure.json, analyzes the
 *      cause, applies one fix, and reruns step 1.
 *   3. If it still fails: node workflow.js report fail <STORY-KEY>
 *      If it passes:      node workflow.js report pass <STORY-KEY>
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REPORTS_DIR = path.join(ROOT, 'reports');
const FAILURE_FILE = path.join(REPORTS_DIR, 'last-failure.json');
const JSON_REPORT_FILE = path.join(REPORTS_DIR, 'results.json');

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: true,
  });
  return result.status ?? 1;
}

function runTests() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  const playwrightDir = path.join(ROOT, 'playwright');
  const exitCode = spawnSync(
    'npx',
    ['playwright', 'test', '--reporter=json'],
    { cwd: playwrightDir, shell: true },
  );

  const stdout = exitCode.stdout ? exitCode.stdout.toString() : '';
  fs.writeFileSync(JSON_REPORT_FILE, stdout);

  const passed = exitCode.status === 0;

  if (!passed) {
    const failure = extractFailureSummary(stdout);
    fs.writeFileSync(FAILURE_FILE, JSON.stringify(failure, null, 2));
    console.error('\nTests failed. Failure details written to reports/last-failure.json');
  } else if (fs.existsSync(FAILURE_FILE)) {
    fs.unlinkSync(FAILURE_FILE);
  }

  return passed ? 0 : 1;
}

function extractFailureSummary(jsonOutput) {
  let report;
  try {
    report = JSON.parse(jsonOutput);
  } catch {
    return {
      scenarioName: 'Unknown',
      expectedResult: 'All tests pass',
      actualResult: 'Test run failed and produced no parseable JSON report',
      errorLogs: jsonOutput.slice(-4000),
      executionTimeMs: 0,
    };
  }

  const failures = [];
  for (const suite of report.suites ?? []) {
    collectFailures(suite, failures);
  }

  const first = failures[0];
  if (!first) {
    return {
      scenarioName: 'Unknown',
      expectedResult: 'All tests pass',
      actualResult: 'Playwright reported a non-zero exit with no failing specs listed',
      errorLogs: JSON.stringify(report.errors ?? report, null, 2).slice(-4000),
      executionTimeMs: report.stats?.duration ?? 0,
    };
  }

  return {
    scenarioName: first.title,
    expectedResult: 'Scenario completes without throwing',
    actualResult: first.error || 'See error logs',
    errorLogs: first.errorLogs,
    screenshotPath: first.screenshotPath,
    executionTimeMs: first.duration,
  };
}

function collectFailures(suite, out) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const lastResult = test.results?.[test.results.length - 1];
      if (lastResult && lastResult.status !== 'passed') {
        const screenshot = lastResult.attachments?.find((a) => a.name === 'screenshot');
        out.push({
          title: spec.title,
          error: lastResult.error?.message ?? 'Unknown error',
          errorLogs: lastResult.error?.stack ?? lastResult.error?.message ?? 'No stack trace captured',
          screenshotPath: screenshot?.path,
          duration: lastResult.duration ?? 0,
        });
      }
    }
  }
  for (const child of suite.suites ?? []) {
    collectFailures(child, out);
  }
}

async function report(outcome, storyKey) {
  if (!storyKey) {
    console.error('Usage: node workflow.js report <pass|fail> <STORY-KEY>');
    process.exit(1);
  }

  const { jiraService } = require('../jira/dist/index.js');

  if (outcome === 'pass') {
    await jiraService.markStoryDone(storyKey);
    console.log(`Marked ${storyKey} as Done.`);
    return;
  }

  if (outcome === 'fail') {
    let failure;
    try {
      failure = JSON.parse(fs.readFileSync(FAILURE_FILE, 'utf-8'));
    } catch {
      console.error('No reports/last-failure.json found. Run `node workflow.js test` first.');
      process.exit(1);
    }

    const created = await jiraService.createBugTicket({
      scenarioName: failure.scenarioName,
      expectedResult: failure.expectedResult,
      actualResult: failure.actualResult,
      errorLogs: failure.errorLogs,
      screenshotPath: failure.screenshotPath,
      executionTimeMs: failure.executionTimeMs,
      environment: 'local-dev',
      linkedIssueKey: storyKey,
    });
    console.log('Bug ticket:', JSON.stringify(created));
    return;
  }

  console.error('Usage: node workflow.js report <pass|fail> <STORY-KEY>');
  process.exit(1);
}

async function main() {
  const [command, ...args] = process.argv.slice(2);

  if (command === 'test') {
    process.exit(runTests());
  }

  if (command === 'report') {
    const [outcome, storyKey] = args;
    await report(outcome, storyKey);
    return;
  }

  console.error('Usage:\n  node workflow.js test\n  node workflow.js report <pass|fail> <STORY-KEY>');
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
