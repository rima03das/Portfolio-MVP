# Hook workflow plan

## Files that change

- Root `package.json` and lockfile, plus `.lefthook.yml`, to install Lefthook
  and register the pre-commit hook.
- `scripts/precommit.mjs` to format staged files, run lint/type/compile checks,
  and scan staged content with Gitleaks without tests.
- `.github/hooks/quality-gates.json` and supporting scripts for Copilot
  turn-end validation and `.env` edit protection.
- `AGENTS.md` to document the enforced hook behavior.
- `docs/IMPROVE.md` to define the Deploy-stage harness improvement step.
- `.github/workflows/ci.yml`, the Playwright configuration, and formatting
  scripts to run full checks on pushes and retain failed browser reports.
- `scripts/check.mjs` to launch commands with explicit argument arrays, using a
  shell only when Windows needs to resolve `npm.cmd`.
- `scripts/check.mjs` and `scripts/run-tests.mjs` to normalize Windows drive
  letter casing in child-process working directories before launching Vitest.
- `docs/status.md` to record implementation and verification.

## Order of work

1. Install Lefthook and define the pre-commit workflow.
2. Add the Copilot `agentStop` and `preToolUse` hooks.
3. Format changed documents and update status.
4. Add push CI with an early full-repository Gitleaks scan, pinned
   `setup-uv@v10.3.3`, Java/Node setup, Chrome-based Playwright, and
   failure-only report upload.
5. Exercise hooks and validate formatting, config, and project checks.

## Risk identified

- Formatting Java through Spotless can inspect more source than the staged
  subset; only originally staged paths should be re-staged.
- Gitleaks must be available in the hook process environment.
- Copilot hook files run only in Copilot-harness sessions; other agent
  providers use different hook formats.
- Shell-command inspection for `.env` is intentionally conservative because
  shell syntax can obscure indirect filesystem writes.
- CI must preserve full Git history for Gitleaks and must make the CLI available
  to the existing `npm run check` scan.
- Passing an entire command line as the executable causes `ENOENT` on POSIX;
  pass the executable and arguments separately, and use the shell only for
  Windows `.cmd` scripts.
- The POSIX Maven wrapper must be tracked as executable because startup, reset,
  formatting, and end-to-end startup execute it directly on Linux.
- Vitest on Windows can load duplicate runtime instances when the process
  working directory uses a lowercase drive letter; normalize the child-process
  working directory casing to match Vite's module paths.
- The repository has no Python dependency manifests, so disable uv's cache
  instead of asking the action to search for cache keys.
- Playwright's HTML reporter should only be enabled in CI; local runs should
  preserve their existing behavior.

## Work in phases and proof

### Phase 1: Configure Lefthook

- Format staged files, then run frontend/backend lint, type/compile validation,
  and staged Gitleaks scanning. Do not invoke tests.
- Proof: exercise pre-commit using a staged formatting fixture and verify the
  staged result is formatted and all test-free checks pass.

### Phase 2: Configure Copilot hooks

- Run the quick quality suite at agent stop and provide failure output as the
  continuation prompt. Allow a subsequent stop when `stop_hook_active` is set.
- Deny write-oriented tool calls targeting `.env`.
- Proof: feed success and simulated-failure event payloads to the stop script,
  verify the one-time bypass, and feed `.env` and ordinary-file payloads to the
  protection script.

### Phase 3: Verify repository

- Run `npm run check:quick` and confirm no tests are wired into the Lefthook
  pre-commit path.
- Proof: inspect Lefthook's configured commands and report each direct hook
  simulation and the repository check result.

### Phase 4: Add push CI

- On every branch push, install and checksum-verify Gitleaks and scan Git
  history and working-tree files before setting up Java, Node, and uv.
- Install npm dependencies and run the full `npm run check` using the runner's
  Google Chrome. Upload the HTML Playwright report on job failure.
- Spawn check commands with separate executable and argument values so POSIX
  runners resolve commands through `PATH`; use the platform shell only for
  Windows `npm.cmd`.
- Proof: validate workflow YAML and Playwright config, then run the full local
  check suite. GitHub-hosted runner execution remains the final integration
  check.
