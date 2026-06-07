# Test Cases — Angular Todo App

## Scope and approach

Test cases are grouped into three categories:
- **Positive** — core business flows under normal conditions
- **Negative** — user input validation and boundary behaviour
- **Edge / API-specific** — behaviour driven by JSONPlaceholder constraints

> The API does not persist data between page reloads. PUT and DELETE succeed for any ID. Response latency can reach 2 seconds. These constraints shape the edge-case scenarios below.

---

## Positive scenarios

| ID | Title | Preconditions | Steps | Expected result | Priority |
|----|-------|---------------|-------|-----------------|----------|
| TC-01 | Create a new todo with valid text | App is open, todo list visible | 1. Type "Buy milk" in the input field. 2. Press Enter or click Add. | New item "Buy milk" appears in the list with Active status. | High |
| TC-02 | Mark an active todo as completed | At least one active todo exists | 1. Click the checkbox next to an active todo. | Todo moves to Completed state; checkbox is checked; item appears in Completed filter. | High |
| TC-03 | Toggle a completed todo back to active | At least one completed todo exists | 1. Click the checkbox next to a completed todo. | Todo returns to Active state; checkbox is unchecked; item disappears from Completed filter. | High |
| TC-04 | Filter Active shows only active todos | Mix of active and completed todos exists | 1. Click the "Active" filter tab. | Only non-completed todos are displayed. Completed todos are hidden. | High |
| TC-05 | Filter Completed shows only completed todos | Mix of active and completed todos exists | 1. Click the "Completed" filter tab. | Only completed todos are displayed. Active todos are hidden. | High |
| TC-06 | Delete a todo from the list | At least one todo exists | 1. Hover over a todo item. 2. Click the delete button (×). | The todo is removed from the list; remaining todos are unaffected. | High |
| TC-07 | Edit the text of an existing todo | At least one active todo exists | 1. Double-click on the todo text. 2. Clear the field and type "Updated task". 3. Press Enter. | The todo text is updated to "Updated task" in the list. | Medium |

---

## Negative scenarios

| ID | Title | Preconditions | Steps | Expected result | Priority |
|----|-------|---------------|-------|-----------------|----------|
| TC-08 | Attempt to add an empty todo | App is open | 1. Leave the input field empty. 2. Press Enter or click Add. | No new todo is created. The list is unchanged. Input field remains empty or shows a validation hint. | High |
| TC-09 | Attempt to add a whitespace-only todo | App is open | 1. Type three spaces in the input field. 2. Press Enter or click Add. | No new todo is created. Whitespace-only input is treated the same as empty input. | Medium |

---

## Edge cases / API-specific

| ID | Title | Preconditions | Steps | Expected result | Priority |
|----|-------|---------------|-------|-----------------|----------|
| TC-10 | List state after page reload | A new todo has been created in the current session | 1. Create a todo "Reload test". 2. Verify it appears. 3. Reload the page (F5). | After reload the manually created todo is not present (JSONPlaceholder does not persist POST data). The initial seed data from the API is shown instead. This is expected behaviour, not a bug. | Medium |
| TC-11 | UI handles API response delay gracefully | App is open | 1. Throttle network to simulate ~2s delay (DevTools or Playwright route). 2. Create a new todo. | UI does not freeze, crash, or show duplicate items. A loading indicator appears (if implemented). The todo appears after the delay. | Medium |
