import { afterEach, describe, expect, it, vi } from 'vitest';
import { DocumentReference, Firestore } from '@google-cloud/firestore';
import { DuplicateError } from '@fjell/core';

// Compare the same installed stable dependency graph with only decoration disabled.
const mode = vi.hoisted(() => ({ decorate: true }));
vi.mock('../../src/errors/decorateOwnedCreate.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/errors/decorateOwnedCreate.js')>();
  return { decorateOwnedCreate: (ops: any, handlerFree: boolean) => mode.decorate ? actual.decorateOwnedCreate(ops, handlerFree) : ops };
});
import { createFirestoreLibrary as primary } from '../../src/primary/FirestoreLibrary.js';
import { createFirestoreLibrary as contained } from '../../src/contained/FirestoreLibrary.js';

const db = new Firestore({ projectId: 'demo-fjell-factory-adversarial' });
const chain = (error: any) => {
  const result: any[] = [];
  while (error && !result.includes(error)) { result.push(error); error = error.cause; }
  return result;
};
const factory = (kind: string, options: any) => kind === 'primary'
  ? primary('member', 'members', db, options, [], {} as any)
  : contained(['member', 'team'] as any, ['members', 'teams'], db, options, [], {} as any);
const key = (kind: string) => kind === 'primary'
  ? { kt: 'member', pk: 0 }
  : { kt: 'member', pk: 0, loc: [{ kt: 'team', pk: 't' }] };
const failure = async (fn: () => Promise<any>) => {
  try { await fn(); throw new Error('unexpected success'); } catch (error) { return error; }
};

afterEach(() => { vi.restoreAllMocks(); mode.decorate = true; });

describe.each(['primary', 'contained'])('actual %s Firestore factory adversarial comparison', kind => {
  it('preserves hook failure and reused adapter duplicate across invocations', async () => {
    vi.spyOn(DocumentReference.prototype, 'create').mockRejectedValue(Object.assign(new Error('exists'), { code: 6 }));
    const first = await failure(() => factory(kind, {}).operations.create({ name: 'first' } as any, { key: key(kind) } as any));
    const duplicate = chain(first).find(value => value instanceof DuplicateError);
    expect(duplicate).toBeInstanceOf(DuplicateError);
    const hook = new Error('hook failure', { cause: duplicate });
    const outcomes = [];
    for (const enabled of [false, true]) {
      mode.decorate = enabled;
      const error = await failure(() => factory(kind, { hooks: { preCreate: async () => { throw hook; } } }).operations.create({ name: 'second' } as any, { key: key(kind) } as any));
      outcomes.push(chain(error).map(value => value.constructor.name));
      expect(chain(error)).toContain(hook);
      expect(error).not.toBe(duplicate);
    }
    expect(outcomes[1]).toEqual(outcomes[0]);
  });

  it('preserves a thrown validator callback error', async () => {
    const callbackError = new Error('validator callback rejected');
    const outcomes = [];
    for (const enabled of [false, true]) {
      mode.decorate = enabled;
      const error = await failure(() => factory(kind, { validators: { onCreate: async () => { throw callbackError; } } }).operations.create({ name: 'x' } as any, { key: key(kind) } as any));
      expect(chain(error)).toContain(callbackError);
      outcomes.push(chain(error).map(value => [value.constructor.name, value.message]));
    }
    expect(outcomes[1]).toEqual(outcomes[0]);
  });

  it('preserves validation and unrelated SDK callback failures', async () => {
    const sdkError = new Error('unrelated SDK callback');
    vi.spyOn(DocumentReference.prototype, 'create').mockRejectedValue(sdkError);
    for (const options of [{ validators: { onCreate: async () => false } }, {}]) {
      const outcomes = [];
      for (const enabled of [false, true]) {
        mode.decorate = enabled;
        const error = await failure(() => factory(kind, options).operations.create({ name: 'x' } as any, { key: key(kind) } as any));
        outcomes.push(chain(error).map(value => [value.constructor.name, value.message]));
        if (!Object.keys(options).length) expect(chain(error)).toContain(sdkError);
        else expect(chain(error).some(value => value.constructor.name === 'CreateValidationError')).toBe(true);
      }
      expect(outcomes[1]).toEqual(outcomes[0]);
    }
  });
});
