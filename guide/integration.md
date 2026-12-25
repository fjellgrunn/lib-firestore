# Connecting @fjell/lib-firestore

Use the verified tag for reproduction. Recheck the version in `package.json` before applying this to a newer checkout.

## Where it fits

Address a nested document by its full route and create a record without silently replacing the old one. Choose one identifier type per path segment. Validate indexes and permissions in your application. Deleting a parent can leave subcollections.

The [example](usage.md) makes one point observable. The roster view has Mira’s name and player key. The Firestore adapter prepares a reference containing only the key. The original view still has the name. The program runs the projection locally. It never opens a Firestore connection and cannot show transaction, permission or index behavior.

## Two connections to consider

| Neighbor | How the application uses it |
| --- | --- |
| [@fjell/registry](https://getfjell.com/registry.html?language=typescript) | Expand the player with a separate, authorized reader when serving a view. |
| [@fjell/lib-sequelize](https://getfjell.com/lib-sequelize.html?language=typescript) | On export to SQL, compare the saved player key against the foreign key. Reconstruct the name through the player record. |

These are design choices. The actual direct Fjell relationships in the [release manifest](https://github.com/fjellgrunn/lib-firestore/blob/77f279f8e574a36af02852fab3192cb6e4354905/package.json) are listed below.

[@fjell/core](https://getfjell.com/core.html?language=typescript), [@fjell/lib](https://getfjell.com/lib.html?language=typescript), [@fjell/logging](https://getfjell.com/logging.html?language=typescript), [@fjell/registry](https://getfjell.com/registry.html?language=typescript), [@fjell/types](https://getfjell.com/types.html?language=typescript), [@fjell/validation](https://getfjell.com/validation.html?language=typescript).

## Try the boundary in your application

In an emulator, race two creates at the same route. Confirm one wins and a sibling parent is untouched.

Check an outcome and its side effects separately. Keep the authorization decision with the application. [Read the related chapters](https://getfjell.com/books.html#route-create) or [run the focused checks](playbooks.md).
