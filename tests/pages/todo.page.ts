import { type Page, type Locator, expect } from '@playwright/test';

/**
 * TodoPage — Page Object for Angular Todo App.
 *
 * Centralises all locators and UI interactions so spec files
 * can describe business behaviour without low-level DOM details.
 *
 * Architecture principle: single source of truth for selectors.
 * If the UI changes, only this file needs to be updated.
 */
export class TodoPage {
  readonly page: Page;

  // Locators — defined once, used everywhere
  readonly input: Locator;
  readonly todoItems: Locator;
  readonly filterAll: Locator;
  readonly filterActive: Locator;
  readonly filterCompleted: Locator;
  readonly footer: Locator;

  constructor(page: Page) {
    this.page = page;

    // Semantic locators preferred (getByRole, getByPlaceholder, getByText)
    // They are resilient to DOM structure changes and reflect user perception.
    this.input = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.locator('.todo-list li');
    this.filterAll = page.getByRole('link', { name: 'All' });
    this.filterActive = page.getByRole('link', { name: 'Active' });
    this.filterCompleted = page.getByRole('link', { name: 'Completed' });
    this.footer = page.locator('.footer');
  }

  /** Navigate to the app */
  async goto() {
    await this.page.goto('/');
    // Wait for the initial todo list to load from JSONPlaceholder API
    await this.page.waitForLoadState('networkidle');
  }

  /** Add a new todo by title */
  async addTodo(title: string) {
    await this.input.fill(title);
    await this.input.press('Enter');
  }

  /** Get a single todo item locator by visible text */
  getTodoItem(title: string): Locator {
    return this.todoItems.filter({ hasText: title });
  }

  /** Toggle the completion state of a todo by title */
  async toggleTodo(title: string) {
    const item = this.getTodoItem(title);
    await item.locator('input[type="checkbox"]').click();
  }

  /** Delete a todo by title (hover to reveal delete button, then click) */
  async deleteTodo(title: string) {
    const item = this.getTodoItem(title);
    await item.hover();
    await item.locator('button.destroy').click();
  }

  /**
   * Edit a todo by double-clicking, clearing the field, typing new text,
   * then confirming with Enter.
   */
  async editTodo(currentTitle: string, newTitle: string) {
    const item = this.getTodoItem(currentTitle);
    await item.locator('label').dblclick();
    const editInput = item.locator('input.edit');
    await editInput.clear();
    await editInput.fill(newTitle);
    await editInput.press('Enter');
  }

  /** Switch to the All filter */
  async filterByAll() {
    await this.filterAll.click();
  }

  /** Switch to the Active filter */
  async filterByActive() {
    await this.filterActive.click();
  }

  /** Switch to the Completed filter */
  async filterByCompleted() {
    await this.filterCompleted.click();
  }

  // --- Assertion helpers ---
  // Basic visibility checks are kept here so specs stay readable.
  // Complex business assertions remain in the spec files.

  /** Assert a todo with the given title is visible in the current view */
  async expectTodoVisible(title: string) {
    await expect(this.getTodoItem(title)).toBeVisible();
  }

  /** Assert a todo with the given title is NOT visible in the current view */
  async expectTodoNotVisible(title: string) {
    await expect(this.getTodoItem(title)).not.toBeVisible();
  }

  /** Return all visible todo title texts as an array */
  async getVisibleTodoTitles(): Promise<string[]> {
    return this.todoItems.locator('label').allTextContents();
  }

  /** Return the number of currently visible todo items */
  async getVisibleTodoCount(): Promise<number> {
    return this.todoItems.count();
  }
}
