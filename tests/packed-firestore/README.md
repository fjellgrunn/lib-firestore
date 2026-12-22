# Packed Firestore emulator regression

Run separately on Node 22 and 24, with `node` and `npm` for that runtime on PATH. Install this checkout's locked dependencies first. Supply Java 25 or later and the official Firestore emulator v1.23.0 JAR whose SHA-256 is `05fc86a1b77fd2c2cb145b54a23755a48fdd990699aff2916b8d560bff55867a`; verify the Java distribution separately. Java 21 cannot run this emulator version because it requires class file version 69. The runner rejects a different emulator digest. It needs npm registry access.

```sh
FIRESTORE_EMULATOR_JAR=/absolute/path/firestore.jar \
FIRESTORE_JAVA=/absolute/path/to/java \
python3 tests/packed-firestore/run.py
```

The runner builds and packs this tree, creates a fresh private consumer, checks that its Fjell runtime graph is deduplicated stable 5.0.0, starts the emulator on loopback using a demo project and a sanitized environment, then exercises primary and contained public factories. It asserts concurrent `pk=0` creates have one winner, preserve stored data and return a top-level shared-Core `DuplicateError` with zero metadata; hook and validation failures must not write. It terminates the emulator and deletes temporary files. These checks are separate from source coverage; they do not test production Firebase, all callbacks, consumer security audit or release provenance. The scratch archive is not a reviewed release artifact.
