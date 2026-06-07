# Angular Todo App — AQA Test Assignment

> **Test assignment for IndigoSoft AQA Engineer position**

## What is implemented

| Part | Artefact | Description |
|------|----------|-------------|
| Part 1 | `docs/TEST_CASES.md` | 10 test cases: 6 positive, 2 negative, 2 edge/API-specific |
| Part 2 | `docs/BUG_REPORTS.md` | 5 bug reports with severity, priority and reproduction steps |
| Part 3 | `tests/` | Playwright + TypeScript E2E automation project |

## Architecture rationale

The project uses **Page Object Pattern** to separate business scenarios from low-level UI mechanics:

- **`tests/pages/todo.page.ts`** — single source of truth for locators and UI actions. If the UI changes, only one file needs updating.
- **`tests/*.spec.ts`** — describe business behavior, not implementation details. Each spec reads like a user story.
- **`tests/utils/test-data.ts`** — centralised test data, no "magic strings" scattered across spec files.

### Testing approach

- Locators: preference for semantic selectors (`getByRole`, `getByPlaceholder`, `getByText`) before CSS/XPath to keep tests closer to real user behaviour.
- Async handling: no fixed `waitForTimeout`, all waits are tied to UI state (element visibility, text change) or network activity.
- Network mocking: happy-path tests run against the real JSONPlaceholder API, while edge-case scenarios use `page.route()` intercepts to simulate delays and non-persistent behaviour.
- Scope of automation: only stable, business-critical flows are automated; exploratory and highly unstable flows are left for manual testing

### Test grouping strategy

| Spec file | What it covers |
|-----------|----------------|
| `todo-create.spec.ts` | Creating todos: valid input, empty input, whitespace-only |
| `todo-filter.spec.ts` | Filter tabs: All, Active, Completed |
| `todo-edit-delete.spec.ts` | Edit, delete, toggle complete |
| `todo-api-edge.spec.ts` | API behaviour: non-persistence after reload, delayed response |

### What is automated vs manual

**Automated:** stable, business-critical, frequently repeated scenarios — create, filter, edit, delete, toggle, basic API edge cases.

**Left in manual/exploratory:** UI visual glitches, subtle race conditions on slow networks, exact ID behaviour in JSONPlaceholder responses — these are better verified exploratorily or via dedicated API-level tests.

### Key design decisions

1. **No `waitForTimeout()`** — every async wait is tied to a real UI state (element visibility, text change, network event). Fixes flakiness.
2. **Real API for happy-path tests** — preserves integration value.
3. **`page.route()` intercept for edge cases** — makes delayed-response and non-persistence tests stable and fast.
4. **Semantic locators first** (`getByRole`, `getByPlaceholder`, `getByText`) — closer to user perception, more resilient to DOM changes.

## How to run

### Prerequisites

- Node.js 18+
- npm 9+
- The Angular Todo App running locally at `http://localhost:4200`

### 1. Start the application

```bash
cd angular-todo-app
npm install
npm start
```

### 2. Install test dependencies

```bash
npm install
npx playwright install --with-deps chromium
```

### 3. Run all tests

```bash
npx playwright test
```

### 4. Run a specific group

```bash
npx playwright test todo-create
npx playwright test todo-filter
npx playwright test todo-edit-delete
npx playwright test todo-api-edge
```

### 5. Run with UI mode

```bash
npx playwright test --ui
```

### 6. View HTML report

```bash
npx playwright show-report
```

## Challenges encountered

- **JSONPlaceholder non-persistence** — after reload, all created/modified tasks disappear because the public API does not persist changes. This is a known API constraint, not an app bug. Tests account for this by verifying state within a single session.
- **PUT/DELETE accepting any ID** — the API returns 200 for non-existent resource IDs. UI behaviour for this scenario is tested via `page.route()` intercept.
- **Async timing** — tasks appear after network round-trips. All assertions use Playwright's built-in auto-retry rather than fixed timeouts.

## Possible improvements

- Add API-level tests (direct HTTP assertions against JSONPlaceholder)
- Extract test data builders for more complex fixtures
- Connect GitHub Actions CI pipeline
- Add `--retries 1` for flaky network-dependent tests
- Expand accessibility checks (ARIA roles, keyboard navigation)
- Deepen network mocking for full offline/error scenarios
