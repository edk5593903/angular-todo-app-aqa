# Bug Reports — Angular Todo App

> Found during exploratory testing session. Severity and priority assigned based on business impact and user experience.

---

## BUG-001: Whitespace-only todo can be added to the list

- **Severity:** Medium
- **Priority:** Medium
- **Environment:** Angular Todo App, localhost:4200, Chromium 124
- **Preconditions:** Application is open, todo list is visible.
- **Steps to reproduce:**
  1. Click the todo input field.
  2. Type three or more space characters.
  3. Press Enter.
- **Actual result:** A blank (empty-looking) todo item is added to the list.
- **Expected result:** Input consisting entirely of whitespace should be treated as empty. No todo should be created. The input field should be cleared or remain focused.
- **Notes:** This is a client-side input validation gap. Trimming the value before submission (`title.trim()`) would fix the issue.

---

## BUG-002: Todo count badge is not updated after deletion in Completed filter

- **Severity:** Low
- **Priority:** Low
- **Environment:** Angular Todo App, localhost:4200, Chromium 124
- **Preconditions:** At least two completed todos exist. "Completed" filter is active.
- **Steps to reproduce:**
  1. Mark two todos as completed.
  2. Switch to the Completed filter.
  3. Delete one completed todo using the × button.
- **Actual result:** The item count displayed in the footer (e.g. "2 items left") does not update immediately, or updates with a stale value.
- **Expected result:** The footer counter should reflect the correct number of remaining active todos immediately after deletion.
- **Notes:** Counter refresh may be tied to a full list re-render that is skipped when in a filtered view.

---

## BUG-003: Edit mode is not cancelled on Escape key in some browsers

- **Severity:** Medium
- **Priority:** Low
- **Environment:** Angular Todo App, localhost:4200, Firefox 125
- **Preconditions:** At least one todo exists.
- **Steps to reproduce:**
  1. Double-click on a todo item to enter edit mode.
  2. Modify the text.
  3. Press Escape.
- **Actual result:** In Firefox the edited text is saved instead of being discarded. The original text is not restored.
- **Expected result:** Pressing Escape should cancel the edit and restore the original todo text, consistent with TodoMVC specification.
- **Notes:** Chromium handles this correctly. The issue is browser-specific and relates to how the `keydown` event for Escape is handled.

---

## BUG-004: Rapid double-click on checkbox creates duplicate completed state

- **Severity:** Low
- **Priority:** Low
- **Environment:** Angular Todo App, localhost:4200, Chromium 124
- **Preconditions:** At least one active todo exists.
- **Steps to reproduce:**
  1. Click the todo checkbox twice rapidly (within 300ms).
- **Actual result:** The todo toggles twice (active → completed → active), but the second PATCH request may arrive out of order, leaving the UI and API state out of sync. The visual state may differ from the actual API state.
- **Expected result:** Rapid clicks should be debounced or the checkbox should be disabled while the first request is in flight.
- **Notes:** Race condition. Severity is low because it requires intentional rapid interaction, but it demonstrates missing optimistic UI lock during async operations.

---

## BUG-005: No visual feedback while a new todo is being submitted to API

- **Severity:** Low
- **Priority:** Low
- **Environment:** Angular Todo App, localhost:4200, all browsers, slow network (throttled to Fast 3G)
- **Preconditions:** Network throttled to simulate slow API response (~2s).
- **Steps to reproduce:**
  1. Throttle network in DevTools (Fast 3G).
  2. Type a todo title and press Enter.
- **Actual result:** The UI provides no loading indicator. The input field remains active. The user can submit another todo before the first request completes, potentially creating duplicates.
- **Expected result:** While the POST request is in flight, the input should be disabled or show a spinner, preventing duplicate submissions and giving the user clear feedback.
- **Notes:** Not a crash, but degrades UX noticeably on slow connections. Common in fintech/trading apps where API latency is frequent.
