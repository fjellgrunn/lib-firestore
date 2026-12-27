import { stripReferenceItems } from "@fjell/lib-firestore";

const merchant = { key: { kt: "merchant", pk: 0 }, name: "Example" };
const entry = { cents: 1250, refs: { merchant } };
const stored = stripReferenceItems(entry);
console.log(stored.refs.merchant.key.pk, "name" in stored.refs.merchant);
