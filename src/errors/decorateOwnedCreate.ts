import { CreateValidationError, HookError } from '@fjell/lib';
import { findInvocationConflict, withCreateInvocation } from './createInvocation.js';

// DRAFT: only apply to operations created by this adapter. External component
// operations may have arbitrary wrappers and must never pass through here.
export function decorateOwnedCreate<T extends { create: (...args: any[]) => Promise<any> }>(operations: T): T {
  const create = operations.create;
  return {
    ...operations,
    create: (...args: Parameters<T['create']>) => withCreateInvocation(async () => {
      try {
        return await create.apply(operations, args);
      } catch (error) {
        const conflict = findInvocationConflict(error, value =>
          value instanceof HookError || value instanceof CreateValidationError);
        throw conflict ?? error;
      }
    }),
  };
}
