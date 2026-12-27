import { type Firestore, Timestamp } from "@google-cloud/firestore";

/** One bounded document per scope. Owner code never runs inside an SDK retry. */
export class FirestoreDecisionStore {
  readonly backend = "firestore";
  // Reserve space below the Firestore document limit for paths and metadata.
  readonly maxBytes = 900 * 1024;
  readonly #db: Firestore;
  readonly #collection: string;

  constructor(db: Firestore, collection = "fjell_decision_scopes_v1") {
    this.#db = db;
    this.#collection = collection;
  }

  #doc(scope: string) {
    return this.#db
      .collection(this.#collection)
      .doc("s-" + Buffer.from(scope).toString("base64url"));
  }

  async load(scope: string) {
    const doc = await this.#doc(scope).get();
    if (!doc.exists) return null;
    const time = doc.updateTime;
    const body: unknown = doc.get("body");
    if (!time || typeof body !== "string") throw new Error("Invalid decision document");
    return { token: time.seconds + ":" + time.nanoseconds, body };
  }

  async commit(scope: string, token: string | null, body: string) {
    if (!body || Buffer.byteLength(body) > this.maxBytes)
      throw new RangeError("Invalid image size");
    const ref = this.#doc(scope);
    try {
      if (token === null) {
        await ref.create({ body });
      } else {
        const parts = /^(\d+):(\d{1,9})$/.exec(token);
        if (!parts) throw new TypeError("Invalid update time");
        const lastUpdateTime = new Timestamp(Number(parts[1]), Number(parts[2]));
        await ref.update({ body }, { lastUpdateTime });
      }
      return true;
    } catch (error) {
      const code = (error as { code?: number }).code;
      if (token === null && code === 6) return false; // ALREADY_EXISTS
      // FAILED_PRECONDITION also covers configuration errors. Only report
      // contention if a different document version is actually visible.
      if (token !== null && (code === 9 || code === 5) && (await this.load(scope))?.token !== token)
        return false;
      throw error;
    }
  }
}
