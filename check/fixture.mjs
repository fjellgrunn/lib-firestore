import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { Firestore } from "@google-cloud/firestore";
import { FirestoreDecisionStore } from "@fjell/lib-firestore/decisions";
export async function fixture(t, _dialect, run) {
  const port = Number(process.env.FJELL_FIRESTORE_PORT);
  assert(
    Number.isInteger(port) && port > 1024 && port <= 65535,
    "Use a disposable local Firestore emulator",
  );
  const collection = "lab-" + (run?.namespace ?? randomUUID());
  const host = "127.0.0.1:" + port;
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, host);
  let db;
  const open = async () => {
    await db?.terminate();
    db = new Firestore({ projectId: "demo-fjell", host, ssl: false });
    return new FirestoreDecisionStore(db, collection);
  };
  t.after(async () => {
    await db?.terminate();
  });
  return { store: await open(), reopen: open };
}
