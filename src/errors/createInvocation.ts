import { AsyncLocalStorage } from 'node:async_hooks';

// Experimental only: integration must identify hook, validation and onError
// boundaries before this can safely be used by either public factory.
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
    if (visited.has(current) || isBoundary(current)) return void 0;
    visited.add(current);
    if (current instanceof Error && marked.has(current)) return current;
    // User-provided errors can expose a throwing cause getter or proxy trap.
    // Failure to inspect a chain must not replace the original public error.
    try {
      current = (current as { cause?: unknown }).cause;
    } catch {
      return void 0;
    }
  }
  return void 0;
}
