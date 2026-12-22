import { describe, expect, it } from 'vitest';
import { findInvocationConflict, markCreateConflict, withCreateInvocation } from '../../src/errors/createInvocation';

const noBoundary = () => false;

describe('experimental per-invocation conflict tracker', () => {
  it('finds only conflicts marked in the active invocation', async () => {
    const duplicate = new Error('duplicate');
    expect(findInvocationConflict(duplicate, noBoundary)).toBeUndefined();
    await withCreateInvocation(async () => {
      markCreateConflict(duplicate);
      expect(findInvocationConflict(new Error('wrapped', { cause: duplicate }), noBoundary)).toBe(duplicate);
    });
    await withCreateInvocation(async () => {
      expect(findInvocationConflict(duplicate, noBoundary)).toBeUndefined();
    });
  });

  it('does not cross a hook boundary or loop over cyclic causes', async () => {
    await withCreateInvocation(async () => {
      const duplicate = new Error('duplicate');
      markCreateConflict(duplicate);
      const hook = new Error('hook', { cause: duplicate });
      expect(findInvocationConflict(new Error('outer', { cause: hook }), (v) => v === hook)).toBeUndefined();
      const cycle: { cause?: unknown } = {};
      cycle.cause = cycle;
      expect(findInvocationConflict(cycle, noBoundary)).toBeUndefined();
    });
  });

  it('leaves errors with inaccessible causes untranslated', async () => {
    await withCreateInvocation(async () => {
      const hostile = Object.defineProperty(new Error('original'), 'cause', {
        get() { throw new Error('cause getter failed'); },
      });
      expect(findInvocationConflict(hostile, noBoundary)).toBeUndefined();
      const proxy = new Proxy({}, {
        get(_target, property) {
          if (property === 'cause') throw new Error('proxy failed');
          return undefined;
        },
      });
      expect(findInvocationConflict(proxy, noBoundary)).toBeUndefined();
    });
  });

  it('isolates overlapping and nested invocations', async () => {
    const one = new Error('one');
    const two = new Error('two');
    await Promise.all([one, two].map((own, index) => withCreateInvocation(async () => {
      markCreateConflict(own);
      await new Promise((resolve) => setTimeout(resolve, index === 0 ? 10 : 1));
      expect(findInvocationConflict(own, noBoundary)).toBe(own);
      expect(findInvocationConflict(own === one ? two : one, noBoundary)).toBeUndefined();
      await withCreateInvocation(async () => expect(findInvocationConflict(own, noBoundary)).toBeUndefined());
      expect(findInvocationConflict(own, noBoundary)).toBe(own);
    })));
  });
});
