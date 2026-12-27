# Using @fjell/lib-firestore 5.1.0 with an agent

A document write needs a clear precondition. Creating an address and replacing an observed document protect against different failures.

**Read first.** Open [FJELL_AGENT.json](FJELL_AGENT.json) beside this file. Check `distribution` against the application before selecting `createCoordinate`, `stripReferenceItems`. Check the installed version and integrity in the application's lockfile. A repository branch can predate the installed package.

Keep the reference key when preparing the persisted form and avoid storing a resolved display record by accident. Test this transformation separately from document creation. Only an emulator write exercises the backend create precondition.

**Skip it when appropriate.** A local representation test needs no hosted Firestore project.

**First test.** Race creates with different payloads and then replay an obsolete change. Check that the loser cannot overwrite the winner. State which condition the adapter actually enforces.

Choose the [API references](agent/api.md), [integration guide](agent/use.md), [verification steps](agent/verify.md) or [task instructions](agent/SKILL.md). Use the source instructions only in a matching checkout. This guidance grants no access or permission to change a service.

---

## Working in the source repository

The following project notes apply to the source checkout. Some commands and links refer to tests or tools omitted from installed packages. Check the cited revision before comparing results.

# Working on @fjell/lib-firestore

[@fjell/lib-firestore@5.0.0](https://www.npmjs.com/package/@fjell/lib-firestore/v/5.0.0) · [source v5.0.0](https://github.com/fjellgrunn/lib-firestore/tree/77f279f8e574a36af02852fab3192cb6e4354905) · [field guide](https://getfjell.com/lib-firestore.html?language=typescript)

Address a nested document by its full route and create a record without silently replacing the old one.

**When to skip it.** Use a plain Firestore document when the native model already fits, no cross-store representation is needed and no reference expansion is shared.

## Before editing

Use the verified tag for reproduction. Recheck the version in `package.json` before applying this to a newer checkout.

1. Read the [local decision](guide/index.md) and [integration boundaries](guide/integration.md). Confirm the application's actual version and dependencies.
2. Start with the [consumer example](guide/usage.md). Which part of a populated reference belongs in a document? Compare the program's last line with the expected observation.
3. Reproduce against the [focused source tests](guide/playbooks.md) and report the exact revision and Node version. Exercise any new behavior in the application as well as in the library.

Choose one identifier type per path segment. Validate indexes and permissions in your application. Deleting a parent can leave subcollections.

The consumer test uses the supported Firestore client. Keep the emulator project isolated. Authentication, permissions and indexes need their own checks.

## Evidence for the change

In an emulator, race two creates at the same route. Confirm one wins and a sibling parent is untouched.

Include the failing assertion, the smallest change, the passing check and what remains unverified. Keep synthetic fixtures separate from customer data. If you only read the [machine-readable decision](https://getfjell.com/agents/lib-firestore.json), label the result as a proposal.

## Decision storage

Use the [decision store guide](DECISIONS.md) for this release. Exercise the component contract and the cross-store checks with disposable data. The application owns the scope and the complete record history.
