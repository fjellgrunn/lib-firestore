# @fjell/lib-firestore in a team roster

[@fjell/lib-firestore@5.0.0](https://www.npmjs.com/package/@fjell/lib-firestore/v/5.0.0) · [source v5.0.0](https://github.com/fjellgrunn/lib-firestore/tree/77f279f8e574a36af02852fab3192cb6e4354905) · [field guide](https://getfjell.com/lib-firestore.html?language=typescript)

Use the verified tag for reproduction. Recheck the version in `package.json` before applying this to a newer checkout.

## Which part of a populated reference belongs in a document?

The roster view has Mira’s name and player key. The Firestore adapter prepares a reference containing only the key. The original view still has the name.

| Decision | Criterion |
| --- | --- |
| Choose this library | Address a nested document by its full route and create a record without silently replacing the old one. |
| Keep it simpler | Use a plain Firestore document when the native model already fits, no cross-store representation is needed and no reference expansion is shared. |
| Responsibility of the caller | Choose one identifier type per path segment. Validate indexes and permissions in your application. Deleting a parent can leave subcollections. |

## Choose a starting point

- [Run one program](usage.md) from a clean consumer. Expected result — The stored reference keeps player 0. The view keeps Mira’s name.
- [Trace the interfaces](integration.md) to see what belongs in the surrounding application.
- [Check the source and plan a failure case](playbooks.md) against the verified release.
- [Read the field books](https://getfjell.com/books.html#route-create) · Is it safe to repeat a create?

[Decision data](https://getfjell.com/agents/lib-firestore.json) · [All sixteen exercises](https://github.com/fjellgrunn/example-node/blob/a67a9797ed28874a4d0cb6c7c2512ea2673ae076/recipes.json)
