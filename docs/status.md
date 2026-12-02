# Portfolio MVP Status

## Status: Core MVP implemented — automated checks and Windows smoke tests pass; cross-platform/performance checks pending

## Goal

Build a local portfolio web portal for a small artist to showcase artworks, manage gallery content, and review engagement metrics from public visitors.

## Current scope

- Web portal, not a standalone app
- Artist/admin dashboard and public gallery experience
- Artwork management: add, edit, delete, publish, unpublish
- Viewer engagement tracking: view, like, dislike, review/comment counts
- Dashboard summary of engagement metrics
- Authentication required for admin access and for visitor likes, dislikes, and comments; public browsing and views remain anonymous
- Local/offline use with persistent data
- Desktop/laptop focus
- No multiple admin accounts, AI, mobile layout, or external integrations in MVP

## Tech stack

- Frontend: React + TypeScript + Vite
- Backend: Java + Spring Boot
- Database: H2 (embedded RDBMS) for MVP

## Current artifact set

- [MVP intent](changes/mvp/intent.md)
- [MVP implementation plan](changes/mvp/plan.md)
- [TECH_STACK.md](TECH_STACK.md)
- [spec.md](spec.md)
- [mockups/mockup-01-dashboard.html](../mockups/mockup-01-dashboard.html) — accepted
- [mockups/mockup-02-gallery.html](../mockups/mockup-02-gallery.html) — accepted
- [mockups/mockup-03-artwork-detail.html](../mockups/mockup-03-artwork-detail.html) — pending review

## Implemented

- React + TypeScript + Vite frontend and Java 21 + Spring Boot + H2 backend
- Public landing page, artwork gallery and detail view; local artwork images
- One-time artist/admin setup and viewer registration/sign-in with role-based access
- Artwork create/edit/search/filter/sort/publish/unpublish/delete workflows
- Likes/dislikes, comments, one view per artwork per browser session, and dashboard metrics
- Five sample artworks with comments and three distinct session-selected landing samples
- Focused frontend/backend tests and Playwright browser workflows
- Cross-platform Node startup/reset/test scripts and Maven wrapper
- Java-home discovery for the wrapper, using `JAVA_HOME` or a Java executable on `PATH`

## Decisions and known limitations

- Viewer registration is open; password recovery is out of MVP scope.
- Authentication uses an HTTP-only browser-session cookie. Repeating a reaction removes it; choosing the opposite replaces it.
- The reset command is destructive: it also deletes all accounts and engagement records.
- Landing sample selection currently uses `sessionStorage` and is scoped to a browser tab.
- Mockup 3 remains pending acceptance; its details are not treated as finalized requirements.
- The spec has no numeric performance target; performance observations and agreement on a threshold remain outstanding.
- Automated suites and Windows runtime verification are complete. macOS/Linux behavior, disconnected-network operation, and quantitative performance are not yet independently validated.

## Verification

- `npm run check:quick` passes all format, lint, type, secret-scanning, unit-test, and coverage checks.
- `npm run check` passes the same checks plus end-to-end tests.
- Frontend: 32 unit/component tests pass; line coverage is 92.77% (475/512), above the 80% threshold.
- Windows check runners normalize drive-letter casing in child-process working directories to avoid duplicate Vitest runtime instances.
- Backend: 14 unit and API integration tests pass; Checkstyle and JaCoCo gates pass.
- Playwright: 2 browser E2E tests pass, covering the admin/viewer workflow, filtering/sorting, delete confirmation, session samples, refresh behavior, local image loading, and absence of external requests. E2E uses port 8081 to avoid conflicts with a running local app on port 8080.
- Gitleaks history and working-tree scans pass with no findings.
- Windows runtime checks pass: `npm start` serves the SPA/API and local images, a published artwork survives a real application restart with the file-backed H2 database, and `npm run reset` restores the sample baseline.
- Linux/macOS startup and reset, true disconnected-network operation, and quantified performance remain unverified.

## Contributor hooks

- `docs/IMPROVE.md` defines the Deploy-stage review step; `AGENTS.md` invokes it after review fixes and before merge.
- Lefthook 2.2.2 is configured as a Git pre-commit hook. A staged Markdown fixture was reformatted and passed frontend lint/type checks, backend Checkstyle/compile, and staged Gitleaks; the hook did not run tests.
- Copilot `agentStop` was exercised with simulated passing and failing check commands. Failures were returned in the block reason, and a subsequent `stop_hook_active` event was allowed.
- Copilot `preToolUse` was exercised with `.env` edit, patch, and shell-command payloads; `.env.example`, unrelated files, and read-only access were allowed.
- Copilot hook handlers were tested directly with representative event payloads. Runtime hook dispatch was not reloaded in this existing session; start a new trusted Copilot-harness session to verify discovery and live event delivery.

## Continuous integration

- `.github/workflows/ci.yml` runs on every branch push. It installs and checksum-verifies Gitleaks, scans repository history and files before setting up Java, Node, or uv, then runs `npm run check`.
- CI pins `astral-sh/setup-uv` to `v10.3.3`, installs the latest uv without caching (there are no Python dependency manifests), and uses the runner's installed Google Chrome. It uploads an HTML Playwright report when the job fails.
- The check runner passes executable names and arguments separately to `spawnSync`, allowing POSIX runners to resolve `npm` and Gitleaks through `PATH`; Windows uses a shell only for `npm.cmd`.
- `backend/mvnw` is tracked as executable for Linux launchers; Windows continues to use `mvnw.cmd`.
- No workflow secrets were added. Local `npm run check` and `npm run check:quick` pass. Hosted CI must be rerun after the POSIX wrapper change is pushed.

## Definition of done

The MVP is done when:

- the artist can manage artworks end-to-end
- visitors can browse and engage with the gallery
- the dashboard reflects key counts accurately
- the portal runs locally with one documented startup command
- sample data can be reset with one documented command
- the project meets the product requirements documented in [spec.md](spec.md)
- frontend, backend, and end-to-end test suites pass; supported platform and offline checks are recorded
