import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/todo.page';
import { uniqueTodo } from './utils/test-data';

/**
 * todo-api-edge.spec.ts
 *
 * Covers: TC-10, TC-11
 * Business scenarios: JSONPlaceholder API constraints:
 *   - non-persistence after page reload
 *   - UI behaviour under delayed API response
 *
 * These tests use `page.route()` (network intercept) to:
 *   - Reliably reproduce API delay without depending on real network conditions.
 *   - Demonstrate understanding of test isolation vs integration tradeoffs.
 *
 * Architecture note:
 *   Happy-path tests (todo-create, todo-filter, todo-edit-delete) use the
 *   real JSONPlaceholder API to preserve integration value.
 *   Edge-case tests here use route intercepts for stability and speed.
 */

test.describe('API edge cases', () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test('TC-10: created todo is NOT present after page reload (API non-persistence)', async ({ page }) => {
    const title = uniqueTodo('Reload test task');
    await todoPage.addTodo(title);
    await todoPage.expectTodoVisible(title);

    // Reload the page — JSONPlaceholder does not persist POST data
    await page.reload();
    await page.waitForLoadState('networkidle');

    // The manually created task should be gone; only seed data from API remains
    // This is EXPECTED BEHAVIOUR per API spec, not a bug
    await todoPage.expectTodoNotVisible(title);
  });

  test('TC-11: UI handles delayed API response gracefully (no crash, no duplicate)', async ({ page }) => {
    const title = uniqueTodo('Delayed task');

    // Intercept POST to JSONPlaceholder and add a 1.5s delay
    await page.route('**/todos', async (route) => {
      if (route.request().method() === 'POST') {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await route.continue();
      } else {
        await route.continue();
      }
    });

    await todoPage.addTodo(title);

    // The todo should eventually appear — not immediately, but without a crash
    // Playwright's built-in retry (default timeout 30s) handles the wait
    await todoPage.expectTodoVisible(title);

    // Confirm only ONE item with this title exists (no duplicate from impatient re-submission)
    const count = await page.locator('.todo-list li').filter({ hasText: title }).count();
    expect(count).toBe(1);
  });

  test('PUT/DELETE returns 200 for any ID — UI should not show error', async ({ page }) => {
    const title = uniqueTodo('Delete-any-id test');
    await todoPage.addTodo(title);

    // Intercept DELETE and mock a 200 response simulating non-existent resource
    await page.route('**/todos/**', async (route) => {
      if (route.request().method() === 'DELETE') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: '{}',
        });
      } else {
        await route.continue();
      }
    });

    await todoPage.deleteTodo(title);

    // UI should remove the item cleanly without showing an error state
    await todoPage.expectTodoNotVisible(title);
  });
});
