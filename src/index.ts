export * from './Coordinate.js';
export * from './Definition.js';
export * from './FirestoreLibrary.js';
export * from './FirestoreLibraryFactory.js';
export * from './Options.js';
export * from './Operations.js';
export * from './Registry.js';
export * as Contained from './contained/index.js';
export * as Primary from './primary/index.js';

// DocProcessor is exported for client applications that subscribe to Firestore updates
// and need to convert Firestore Timestamps to JavaScript Date objects.
export * from './DocProcessor.js';

// Export Firestore-specific reference handling
export * from './processing/ReferenceBuilder.js';
