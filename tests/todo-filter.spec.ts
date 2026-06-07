import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/todo.page';
import { uniqueTodo } from './utils/test-data';

/**
 * todo-filter.spec.ts
 *
 * Covers: TC-04, TC-05
 * Business scenarios: filter tabs — Active and Completed views.
 */

test.describe('Filter todos', () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test('TC-04: Active filter shows only active todos', async () => {
    const activeTitle = uniqueTodo('Active task');
    const completedTitle = uniqueTodo('Completed task');

    // Set up: one active, one completed
    await todoPage.addTodo(activeTitle);
    await todoPage.addTodo(completedTitle);
    await todoPage.toggleTodo(completedTitle);

    await todoPage.filterByActive();

    await todoPage.expectTodoVisible(activeTitle);
    await todoPage.expectTodoNotVisible(completedTitle);
  });

  test('TC-05: Completed filter shows only completed todos', async () => {
    const activeTitle = uniqueTodo('Active task');
    const completedTitle = uniqueTodo('Completed task');

    await todoPage.addTodo(activeTitle);
    await todoPage.addTodo(completedTitle);
    await todoPage.toggleTodo(completedTitle);

    await todoPage.filterByCompleted();

    await todoPage.expectTodoVisible(completedTitle);
    await todoPage.expectTodoNotVisible(activeTitle);
  });

  test('All filter shows all todos regardless of status', async () => {
    const activeTitle = uniqueTodo('Active task');
    const completedTitle = uniqueTodo('Completed task');

    await todoPage.addTodo(activeTitle);
    await todoPage.addTodo(completedTitle);
    await todoPage.toggleTodo(completedTitle);

    // Ensure we are on All filter
    await todoPage.filterByAll();

    await todoPage.expectTodoVisible(activeTitle);
    await todoPage.expectTodoVisible(completedTitle);
  });
});
