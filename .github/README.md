# @fjell/lib-firestore

Maps a record and its parent keys to a Firestore document. Configure the collection path, reference handling and write conditions for each Item type.

[npm 5.0.1](https://www.npmjs.com/package/@fjell/lib-firestore/v/5.0.1) · [Release source](https://github.com/fjellgrunn/lib-firestore/tree/d5682915dbd83c51d81e24a223d95b38d6dca44d) · [Manifest](https://github.com/fjellgrunn/lib-firestore/blob/d5682915dbd83c51d81e24a223d95b38d6dca44d/package.json)

## Store a reference without copying the related fields

The storage representation retains the key of the related Item. It omits populated fields from the projection. This transformation runs locally without a Firestore connection.

Save [lib-firestore.mjs](https://github.com/fjellgrunn/lib-firestore/blob/working/docs/lib-firestore.mjs) in an empty directory. Run the following with Node.js 22.14+ or 24 and npm.

```sh
npm install --save-exact @fjell/lib-firestore@5.0.1 @google-cloud/firestore@9.4.1
node lib-firestore.mjs
```

```js
import { stripReferenceItems } from "@fjell/lib-firestore";

const merchant = { key: { kt: "merchant", pk: 0 }, name: "Example" };
const entry = { cents: 1250, refs: { merchant } };
const stored = stripReferenceItems(entry);
console.log(stored.refs.merchant.key.pk, "name" in stored.refs.merchant);
```

Expected output

```text
0 false
```

## Store Items in Firestore

Choose an unambiguous path for each full key and keep the ID types consistent. Define whether each operation creates, replaces or merges a document. Deleting a parent requires a separate policy for subcollections.

| API | Use |
| --- | --- |
| `createFirestoreLibrary` | Bind Item operations to a Firestore collection and its parent paths. |
| `createCoordinate` | Describe the key type path the library handles. |
| `stripReferenceItems` | Prepare the write representation without copying resolved objects into the document. |

Use a transaction or a supported write precondition for concurrent changes. Deleting a document can leave its subcollections in place. Test the cleanup policy explicitly.

## Application checks

Use a disposable emulator. Issue two create requests for one path and check the final document. Repeat under another parent. Verify production permissions independently of emulator results.

## Documentation

[API reference](https://getfjell.com/lib-firestore.html?language=typescript) · [Diagram](https://getfjell.com/diagrams.html?language=typescript#flow-lib-firestore) · [Dependencies](https://getfjell.com/architecture.html?language=typescript#part-lib-firestore) · [Tests](https://getfjell.com/lib-firestore.html?language=typescript#reference-check)

[Integration and tests](https://github.com/fjellgrunn/lib-firestore/blob/working/docs/README.md) · [More examples](https://getfjell.com/example-node.html#sample-lib-firestore) · [Agent guide](https://getfjell.com/agents.html#guide-lib-firestore)
