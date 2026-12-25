# Which part of a populated reference belongs in a document?

[@fjell/lib-firestore@5.0.0](https://www.npmjs.com/package/@fjell/lib-firestore/v/5.0.0) · [source v5.0.0](https://github.com/fjellgrunn/lib-firestore/tree/77f279f8e574a36af02852fab3192cb6e4354905) · [field guide](https://getfjell.com/lib-firestore.html?language=typescript)

The roster view has Mira’s name and player key. The Firestore adapter prepares a reference containing only the key. The original view still has the name.

## Run with a checked lockfile

Use Node.js 22.14+ or 24. In a fresh parent directory run the following. The lab's checkout contains all sixteen exercises. The standalone variant below installs just this example’s inputs.

~~~sh
git clone --depth 1 --branch v0.1.0 https://github.com/fjellgrunn/example-node.git fjell-node-lab
cd fjell-node-lab
node scripts/run.mjs --describe lib-firestore
npm ci
npm test
node scripts/run.mjs --json lib-firestore
~~~

Look for this observation in the JSON result.

> The stored reference keeps player 0. The view keeps Mira’s name.

The program runs the projection locally. It never opens a Firestore connection and cannot show transaction, permission or index behavior.

## Run only this program

Start in a new empty directory outside the lab. Save the following as `package.json`. Keep the resulting lockfile for a repeatable run. It pins transitive versions that can change on a new resolution.

~~~json
{
  "name": "club-lib-firestore",
  "private": true,
  "type": "module",
  "version": "0.0.0",
  "dependencies": {
    "@fjell/lib-firestore": "5.0.0",
    "@google-cloud/firestore": "9.4.1"
  },
  "devDependencies": {
    "typescript": "5.9.3",
    "@types/node": "22.20.8"
  }
}
~~~

Save [lib-firestore.mts](https://github.com/fjellgrunn/example-node/blob/a67a9797ed28874a4d0cb6c7c2512ea2673ae076/examples/lib-firestore.mts) alongside the manifest. This listing matches its source at `a67a9797ed28`.

~~~ts
import assert from "node:assert/strict";
import { createCoordinate, stripReferenceItems } from "@fjell/lib-firestore";

const address = createCoordinate(["registration", "season", "team"], ["cup"]);
assert.deepEqual(address.scopes, ["firestore", "cup"]);
const player = { key: { kt: "player", pk: 0 }, name: "Mira" };
const projected = { shirt: 7, refs: { player } };
const forStorage = stripReferenceItems<"registration", "season", "team">(projected);
assert.deepEqual(forStorage, {
  shirt: 7,
  refs: { player: { key: { kt: "player", pk: 0 } } },
});
assert.equal(projected.refs.player.name, "Mira");
console.log("The stored reference keeps player 0. The view keeps Mira’s name.");
~~~

The two compiler invocations check Bundler resolution and produce a NodeNext build. Check the audit output, including any advisories below the failure threshold.

~~~sh
npm install --package-lock-only
npm ci
npm ls --all
npm audit --audit-level=high
node node_modules/typescript/bin/tsc lib-firestore.mts --strict --noUncheckedIndexedAccess --verbatimModuleSyntax --noEmitOnError --target ES2022 --types node --outDir build --noEmit --module ESNext --moduleResolution Bundler
node node_modules/typescript/bin/tsc lib-firestore.mts --strict --noUncheckedIndexedAccess --verbatimModuleSyntax --noEmitOnError --target ES2022 --types node --outDir build --module NodeNext
node build/lib-firestore.mjs
~~~

Both variants used synthetic data. The stand-alone program prints the observation above. [Try a related failure case](playbooks.md) or [review the integration](integration.md).
