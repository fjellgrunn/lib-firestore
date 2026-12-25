# @fjell/lib-firestore playbook

[@fjell/lib-firestore@5.0.0](https://www.npmjs.com/package/@fjell/lib-firestore/v/5.0.0) · [source v5.0.0](https://github.com/fjellgrunn/lib-firestore/tree/77f279f8e574a36af02852fab3192cb6e4354905) · [field guide](https://getfjell.com/lib-firestore.html?language=typescript)

Use the verified tag for reproduction. Recheck the version in `package.json` before applying this to a newer checkout.

## 1. Decide before adding a dependency

Address a nested document by its full route and create a record without silently replacing the old one. Use a plain Firestore document when the native model already fits, no cross-store representation is needed and no reference expansion is shared.

Read the [decision record](https://getfjell.com/agents/lib-firestore.json) or run `node src/cli.mjs explain lib-firestore typescript` in [Navigator v0.2.0](https://github.com/fjellgrunn/navigator/tree/v0.2.0). The decision includes a proposed test. An adviser cannot certify the environment where your application will run.

## 2. Reproduce one behavior

Follow [the consumer run](usage.md). Match the package version, source SHA-256 and observation from `node scripts/run.mjs --json lib-firestore` with the [pinned recipe](https://github.com/fjellgrunn/example-node/blob/a67a9797ed28874a4d0cb6c7c2512ea2673ae076/recipes.json). If the dependency tree differs, record it before changing any code.

The program runs the projection locally. It never opens a Firestore connection and cannot show transaction, permission or index behavior.

## 3. Check the source

Use Node.js 22.14+ or 24 in a fresh folder. The checked source revision is `77f279f8e574a36af02852fab3192cb6e4354905`.

~~~sh
git clone --depth 1 --branch v5.0.0 https://github.com/fjellgrunn/lib-firestore.git inspect-lib-firestore
cd inspect-lib-firestore
test "$(git rev-parse HEAD)" = "77f279f8e574a36af02852fab3192cb6e4354905" || exit 1
npm ci
node node_modules/vitest/vitest.mjs run tests/errors/ownedIdentity.test.ts tests/errors/decorateOwnedCreate.test.ts tests/ops/create.test.ts
~~~

This focused run passed **16 tests** on each of Node.js 22.24 and 24.24. The consumer above runs against npm. The tests here exercise a source checkout.

- [tests/errors/ownedIdentity.test.ts](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/errors/ownedIdentity.test.ts)
- [tests/errors/decorateOwnedCreate.test.ts](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/errors/decorateOwnedCreate.test.ts)
- [tests/ops/create.test.ts](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts)

## 4. Extend the exercise

In a local emulator, create the registration under two teams. Race creates under one team, read both documents and confirm only the intended player key was stored. Test deployed indexes and rules separately.

This is a proposed application check. Record the setup, inputs, observations and any remaining differences. State whether the backing service was real, emulated or absent.
