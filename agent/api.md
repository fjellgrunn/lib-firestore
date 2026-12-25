# Source map · @fjell/lib-firestore 5.0.1

Resolve `@fjell/lib-firestore` in the consuming workspace. Check the exact export map, declarations and ESM entry point before generating an import.

## Start here

- [`createCoordinate`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/src/Coordinate.ts#L9) · declaration
- [`stripReferenceItems`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/src/processing/ReferenceBuilder.ts#L210) · declaration

Keep the reference key when preparing the persisted form and avoid storing a resolved display record by accident. Test this transformation separately from document creation. Only an emulator write exercises the backend create precondition.

Use these anchors to inspect the declarations and the relevant examples in a single revision. A file path is a reference for reading source. It does not grant a supported deep import. Confirm argument and return types before editing the caller.

## Read a check before implementing

- [`getCreateOperation`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts#L86)
- [`does not mark an already-exists error from a later read as an atomic conflict`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts#L119)
- [`creates a document with a generated key when no key is provided`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts#L134)
- [`creates a document with a provided PriKey`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts#L156)
- [`creates a document with a provided ComKey and locations`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts#L164)
- [`creates a document with explicit locations (no key)`](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts#L185)

The [reference file](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/tests/ops/create.test.ts) comes from `77f279f8e574a36af02852fab3192cb6e4354905`. Its SHA-256 is `3ebbc886333068b1e82bd7bfb3b20c98f95c4e1b34732d09182cf4db65bb02a6`. Compare the complete file at that commit with the recorded bytes if there is a version discrepancy.

## Catch the wrong result

Race creates with different payloads and then replay an obsolete change. Check that the loser cannot overwrite the winner. State which condition the adapter actually enforces.

[Run the source checks](verify.md) · [Plan an integration](use.md)
