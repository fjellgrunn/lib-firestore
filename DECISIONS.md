# Store decisions in Firestore

`@fjell/lib-firestore/decisions` implements the storage contract from `@fjell/decisions/store`. Write decision scopes using create and update-time preconditions with a Firestore server client. The ordinary Item API is unchanged.

Install Decisions 0.2.0 and this component together with Node.js 22.14+ or 24.

~~~sh
npm install --save-exact https://github.com/fjellgrunn/studio/releases/download/v0.2.0/fjell-decisions-0.2.0.tgz @fjell/lib-firestore@5.1.0
~~~

Supply `firestore`, an authenticated server-side Firestore client from @google-cloud/firestore. The host must supply an authenticated `access` object with a scope, actor and authorization function. The calling application supplies the initial offers, goals and coverage in `seed`.

```js
import { StoredDecisions } from "@fjell/decisions/store";
import { FirestoreDecisionStore } from "@fjell/lib-firestore/decisions";

const store = new FirestoreDecisionStore(firestore);
const host = new StoredDecisions(store, access);
await host.initialize(seed); // Only for a new scope
const decision = await host.current(0);
console.log(decision.ref.key, decision.answer);
```

To resume, construct the host again with the same scope and omit initialization. Pass `host.reader()` to observers. Keep the raw store and the host in trusted code.

## Persistence

Each scope occupies a document in `fjell_decision_scopes_v1`, or a dedicated collection supplied as the second argument. The document ID encodes the complete scope, including slashes. The first write uses create. Subsequent updates supply the last observed document timestamp, including nanoseconds. A concurrent change prevents a stale write.

Use the server SDK. Apply least privilege to the collection and avoid indexing the large body field. One frequently updated scope can become a hot document. The 900 KiB limit leaves headroom for document metadata. Reject new writes at the limit and retain the previous state.

All changes to the protected facts, holds, permissions and bookings must go through the same authority. If records in another system change independently, its writes are outside this guarantee. Retry an uncertain approval with its original decision reference and request ID. External provisioning needs a separate protocol.

## Verify from source

Run `npm run build`, then `npm run test:decisions`. Use the isolated integration launcher in the source kit. It supplies FJELL_FIRESTORE_PORT and FIRESTORE_EMULATOR_HOST for this test. The test races three writers, checks the stored result after reopening and rejects stale or oversized replacements.
