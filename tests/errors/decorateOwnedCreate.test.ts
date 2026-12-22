import { describe, expect, it } from 'vitest';
import { HookError } from '@fjell/lib';
import { decorateOwnedCreate } from '../../src/errors/decorateOwnedCreate';
import { markCreateConflict } from '../../src/errors/createInvocation';
import { createFirestoreLibraryFromComponents } from '../../src/FirestoreLibrary';

describe('adapter-owned create boundary (draft)', () => {
  it('unwraps only a conflict marked by this invocation and keeps other methods', async () => {
    const conflict = new Error('duplicate');
    const operations = { create: async () => { markCreateConflict(conflict); throw new Error('wrapped', { cause: conflict }); }, get: () => 42 };
    const decorated = decorateOwnedCreate(operations, true);
    expect(decorated.get()).toBe(42);
    await expect(decorated.create()).rejects.toBe(conflict);
    const reused = decorateOwnedCreate({ create: async () => { throw new Error('reused', { cause: conflict }); } }, true);
    await expect(reused.create()).rejects.not.toBe(conflict);
  });

  it('does not unwrap across a hook boundary', async () => {
    const conflict = new Error('duplicate');
    const hook = new HookError('hook', 'create', { kta: ['person'], scopes: [] } as any, { cause: conflict });
    const operations = decorateOwnedCreate({ create: async () => { markCreateConflict(conflict); throw new Error('outer', { cause: hook }); } }, true);
    await expect(operations.create()).rejects.toMatchObject({ cause: hook });
  });

  it('preserves an error returned by a caller handler that wraps the current conflict', async () => {
    const conflict = new Error('duplicate');
    const handlerError = new Error('caller handler', { cause: conflict });
    const original = {
      create: async () => {
        markCreateConflict(conflict);
        // Model a caller onError handler wrapping the current invocation's error.
        throw handlerError;
      },
    };
    const originalCreate = original.create;
    const operations = decorateOwnedCreate(original);
    expect(operations.create).toBe(originalCreate);
    await expect(operations.create()).rejects.toBe(handlerError);
  });

  it('leaves caller-supplied generic operations untouched', () => {
    const operations = { create: async () => 1 } as any;
    const library = createFirestoreLibraryFromComponents({} as any, {} as any, {} as any, operations, {} as any);
    expect(library.operations).toBe(operations);
    expect(library.operations.create).toBe(operations.create);
  });
});
