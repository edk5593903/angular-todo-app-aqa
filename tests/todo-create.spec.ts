import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/todo.page';
import { uniqueTodo } from './utils/test-data';

/**
 * todo-create.spec.ts
 *
 * Covers: TC-01, TC-08, TC-09
 * Business scenarios: creating todos — valid input, empty, whitespace-only.
 */

test.describe('Create todo', () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test('TC-01: should create a new todo with valid text', async () => {
    const title = uniqueTodo('Buy milk');
    await todoPage.addTodo(title);

    // Wait for the item to appear — no fixed timeout, Playwright retries assertion automatically
    await todoPage.expectTodoVisible(title);
  });

  test('TC-08: should not create a todo when input is empty', async ({ page }) => {
    const countBefore = await todoPage.getVisibleTodoCount();

    // Press Enter with empty input
    await todoPage.input.press('Enter');

    // Wait briefly for any potential DOM update, then check count is unchanged
    await page.waitForTimeout(300);
    const countAfter = await todoPage.getVisibleTodoCount();

    expect(countAfter).toBe(countBefore);
  });

  test('TC-09: should not create a todo when input contains only whitespace', async ({ page }) => {
    const countBefore = await todoPage.getVisibleTodoCount();

    await todoPage.addTodo('   ');

    await page.waitForTimeout(300);
    const countAfter = await todoPage.getVisibleTodoCount();

    // Whitespace-only input should be treated as empty (this test may expose BUG-001)
    expect(countAfter).toBe(countBefore);
  });
});
