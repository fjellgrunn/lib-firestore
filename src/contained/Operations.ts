import { Definition } from "../Definition.js";
import * as Abstract from "../Operations.js";
import { getAllOperation } from "../contained/ops/all.js";
import { getOneOperation } from "../contained/ops/one.js";
import { Item } from "@fjell/types";
import { Operations, Registry } from "@fjell/lib";

import LibLogger from '../logger.js';

const logger = LibLogger.get('contained', 'Operations');

export const createOperations = <
  V extends Item<S, L1, L2, L3, L4, L5>,
  S extends string,
  L1 extends string = never,
  L2 extends string = never,
  L3 extends string = never,
  L4 extends string = never,
  L5 extends string = never
>(
    firestore: FirebaseFirestore.Firestore,
    definition: Definition<V, S, L1, L2, L3, L4, L5>,
    registry: Registry,
  ):
  Operations<V, S, L1, L2, L3, L4, L5> => {
  logger.default('createOperations', { firestore, definition });

  const operations = Abstract.createOperations(firestore, definition, registry);
  return {
    ...operations,
    all: getAllOperation(firestore, definition, registry),
    one: getOneOperation(firestore, definition, registry),
  }
}
