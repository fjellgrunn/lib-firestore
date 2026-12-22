import { describe, expect, it } from 'vitest';
import { decorateOwnedCreate } from '../../src/errors/decorateOwnedCreate';
import { findInvocationConflict, withCreateInvocation } from '../../src/errors/createInvocation';

describe('owned operations identity', () => {
  it('preserves object, property flags, receiver and avoids double wrapping', async () => {
    const operations = { value: 42, create: async function() { return this.value; } };
    Object.defineProperty(operations, 'create', { enumerable: false, writable: true, configurable: true });
    const before = Object.getOwnPropertyDescriptor(operations, 'create')!;
    expect(decorateOwnedCreate(operations, true)).toBe(operations);
    const after = Object.getOwnPropertyDescriptor(operations, 'create')!;
    expect({ ...after, value: before.value }).toEqual(before);
    expect(await operations.create()).toBe(42);
    const wrapped = operations.create;
    expect(wrapped).not.toBe(before.value);
    decorateOwnedCreate(operations, true);
    expect(operations.create).toBe(wrapped);
  });

  it('does not create absent methods or change locked descriptors', () => {
    const partial = {} as any;
    expect(decorateOwnedCreate(partial, true)).toBe(partial);
    expect('create' in partial).toBe(false);
    const locked = Object.defineProperty({}, 'create', { value: async () => 1, writable: false, configurable: false });
    const before = Object.getOwnPropertyDescriptor(locked, 'create');
    decorateOwnedCreate(locked as any, true);
    expect(Object.getOwnPropertyDescriptor(locked, 'create')).toEqual(before);
  });

  it('does not replace errors whose prototype inspection throws', async () => {
    const hostile = new Proxy({}, { getPrototypeOf() { throw new Error('trap'); } });
    await withCreateInvocation(async () => {
      expect(findInvocationConflict(hostile, value => value instanceof Error)).toBeUndefined();
    });
    const operations = decorateOwnedCreate({ create: async () => { throw hostile; } }, true);
    await expect(operations.create()).rejects.toBe(hostile);
  });
});
