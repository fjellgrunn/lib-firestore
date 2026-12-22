import { AsyncLocalStorage } from 'node:async_hooks';

// Keep conflict provenance per invocation. Consumers must stop traversal at
// hook/validation boundaries and opt in only to handler-free owned wrappers.
const invocations = new AsyncLocalStorage<Set<Error>>();

export function withCreateInvocation<T>(operation: () => Promise<T>): Promise<T> {
  return invocations.run(new Set<Error>(), operation);
}

export function markCreateConflict(error: Error): void {
  invocations.getStore()?.add(error);
}

export function findInvocationConflict(
  error: unknown,
  isBoundary: (value: object) => boolean,
): Error | undefined {
  const marked = invocations.getStore();
  if (!marked) return void 0;
  const visited = new Set<object>();
  let current: unknown = error;
  while (current !== null && typeof current === 'object') {
    if (visited.has(current)) return void 0;
    visited.add(current);
    // Both instanceof and cause access can trigger hostile proxy traps.
    try {
      if (isBoundary(current)) return void 0;
      if (current instanceof Error && marked.has(current)) return current;
      current = (current as { cause?: unknown }).cause;
    } catch {
      return void 0;
    }
  }
  return void 0;
}
