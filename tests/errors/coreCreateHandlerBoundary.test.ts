import { describe, expect, it } from 'vitest';
import { createCreateWrapper } from '@fjell/core';
import { decorateOwnedCreate } from '../../src/errors/decorateOwnedCreate';
import { markCreateConflict } from '../../src/errors/createInvocation';

const coordinate = { kta: ['person'], scopes: [] } as any;

describe('actual Core create wrapper handler boundary', () => {
  it('returns the exact handler error before the adapter decorator', async () => {
    const conflict = new Error('duplicate');
    const handlerError = new Error('handler failure', { cause: conflict });
    const wrapped = createCreateWrapper(coordinate, async () => { throw conflict; }, {
      skipValidation: true,
      onError: () => handlerError,
    });
    await expect(wrapped({} as any)).rejects.toBe(handlerError);
  });

  it('preserves the exact handler error through the adapter decorator', async () => {
    const conflict = new Error('duplicate');
    const handlerError = new Error('handler failure', { cause: conflict });
    const wrapped = createCreateWrapper(coordinate, async () => {
      markCreateConflict(conflict);
      throw conflict;
    }, { skipValidation: true, onError: () => handlerError });
    const operations = decorateOwnedCreate({ create: wrapped }, false);
    expect(operations.create).toBe(wrapped);
    await expect(operations.create({} as any)).rejects.toBe(handlerError);
  });
});
