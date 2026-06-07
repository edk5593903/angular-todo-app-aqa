/**
 * test-data.ts — centralised test data helpers.
 *
 * Avoids "magic strings" scattered across spec files.
 * Unique timestamps prevent cross-test collisions.
 */

export const TODO_TITLES = {
  valid: 'Buy milk',
  validAlt: 'Walk the dog',
  longText: 'A'.repeat(200),
  specialChars: '<script>alert(1)</script>',
  emoji: '🚀 Launch feature',
} as const;

/** Generate a unique todo title to avoid cross-test interference */
export function uniqueTodo(prefix = 'Task'): string {
  return `${prefix} ${Date.now()}`;
}

export const FILTERS = {
  all: 'All',
  active: 'Active',
  completed: 'Completed',
} as const;
