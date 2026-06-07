import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/todo.page';
import { uniqueTodo } from './utils/test-data';

/**
 * todo-edit-delete.spec.ts
 *
 * Covers: TC-02, TC-03, TC-06, TC-07
 * Business scenarios: toggle complete, edit, delete.
 */

test.describe('Edit and delete todos', () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test('TC-02: should mark an active todo as completed', async () => {
    const title = uniqueTodo('Task to complete');
    await todoPage.addTodo(title);

    await todoPage.toggleTodo(title);

    // After toggling, item should be marked completed (has CSS class 'completed')
    const item = todoPage.getTodoItem(title);
    await expect(item).toHaveClass(/completed/);
  });

  test('TC-03: should toggle a completed todo back to active', async () => {
    const title = uniqueTodo('Task to toggle back');
    await todoPage.addTodo(title);

    // Mark as completed
    await todoPage.toggleTodo(title);
    const item = todoPage.getTodoItem(title);
    await expect(item).toHaveClass(/completed/);

    // Toggle back to active
    await todoPage.toggleTodo(title);
    await expect(item).not.toHaveClass(/completed/);
  });

  test('TC-06: should delete a todo from the list', async () => {
    const title = uniqueTodo('Task to delete');
    await todoPage.addTodo(title);
    await todoPage.expectTodoVisible(title);

    await todoPage.deleteTodo(title);

    // After deletion the item should not be present
    await todoPage.expectTodoNotVisible(title);
  });

  test('TC-07: should edit the text of an existing todo', async () => {
    const originalTitle = uniqueTodo('Original task');
    const updatedTitle = uniqueTodo('Updated task');

    await todoPage.addTodo(originalTitle);
    await todoPage.editTodo(originalTitle, updatedTitle);

    // Old title gone, new title visible
    await todoPage.expectTodoNotVisible(originalTitle);
    await todoPage.expectTodoVisible(updatedTitle);
  });
});
