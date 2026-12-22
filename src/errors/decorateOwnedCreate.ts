import { CreateValidationError, HookError } from '@fjell/lib';
import { findInvocationConflict, withCreateInvocation } from './createInvocation.js';

// Only adapter-owned operations may be decorated; external operations are untouched.
const decorated = new WeakSet<(...args: any[]) => any>();

export function decorateOwnedCreate<T extends { create: (...args: any[]) => Promise<any> }>(operations: T, handlerFree = false): T {
  // Only opt in where the adapter constructs the underlying Core wrapper without onError.
  if (!handlerFree) return operations;
  const descriptor = Object.getOwnPropertyDescriptor(operations, 'create');
  // Do not synthesize methods on partial objects or change accessor semantics.
  if (!descriptor || !('value' in descriptor) || typeof descriptor.value !== 'function' || decorated.has(descriptor.value)) return operations;
  if (!descriptor.configurable && !descriptor.writable) return operations;
  const create = descriptor.value;
  const wrapper = function(this: unknown, ...args: any[]) {
    return withCreateInvocation(async () => {
      try {
        return await create.apply(this, args);
      } catch (error) {
        const conflict = findInvocationConflict(error, value =>
          value instanceof HookError || value instanceof CreateValidationError);
        throw conflict ?? error;
      }
    });
  };
  decorated.add(wrapper);
  Object.defineProperty(operations, 'create', { ...descriptor, value: wrapper });
  return operations;
}
