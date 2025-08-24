

## Architectural

* [x] React needed `RefHolder`s because of the order in which components rendered. SolidJS does not need `RefHolder`s. They have been eliminated from the codebase!

* [ ] Model management is needlessly complicated. `Repository` instances transition between various states; over-engineered `ModelObserver` instances and `ObserveModel` HOCs do a lot of work that could be vastly simplified. Right now it’s very, very hard to reason about, and reactivity seems to be hacked in instead of a natural consequence of the system.

  There are typically four layers: `TabItem` -> `Container` -> `Controller` -> `View`. Some of these just exist to fetch some model data and pass it to a child. We can instead do this within the same component via SolidJS’s `createResource` (or bring in `@tanstack/query` if we need something more elaborate). Then we can eliminate at least one layer of components, if not more.

* [ ] The package uses heavy renderer processes for its worker pool! Haven’t dug deep into what actually happens in these workers, but I assume they just run `GitShellOutStrategy` jobs… in which case they could be replaced with a pool of bare `node` processes (or, presumably, web workers, though simple `node` processes should be the first thing we try).

  This is mentioned in the wishlist from the `github` repo’s docs! They didn’t like it, either. I’m 95% certain we can sub in `Task` instances.

  The actual worker management is very hard to wrap my head around, but once I port over the unit tests I think it’ll be easier to make changes with confidence.

* [ ] Technically, `Repository#getWorkingDirectoryPath` can return a string or `null`… because `Repository` comprises all possible states of repository-ness, including the absence of a repository. When a repository is in the `Present` state, however, it should be possible to guarantee that `getWorkingDirectoryPath` will return a `string`… and if so, that would save a lot of headaches from _a lot_ of code assuming it will return a string.

  Once we get below `RootController` in the view hierarchy, most views can only really be shown for repositories that are present. Hence we can do the enforcement very early on and skip a lot of `null` checks.

## Views

* [ ] Figure out focus management. The existing package has great keyboard support and we don’t want to regress that; but it relies heavily on the ability to treat components as class instances and to refer to data defined statically on the component itself.

  The upside to all this complexity is that the focus management really is top-notch, and invented by someone who clearly used their keyboard quite a bit. For instance, the interdependence between otherwise unrelated components is a consequence of the exhaustiveness of the management ("if the user advances focus forward, focus the first focusable thing in _\[my next sibling component\]_").

  This might be easily adaptable to an approach where we annotate the function name itself with extra props, but we should investigate all possible approaches in case there’s something simpler. We should also lean into native browser APIs if it makes sense; for instance, `showModalDialog` is great because it includes implicit focus management.
  
  Still, it’s important that any simplicity gains don’t come at the expense of the functionality!

## GitHub API

* [ ] Figure out a vastly simpler way of doing GraphQL queries. It’s 2025 and we don’t need HOCs or any of the Relay baggage.

  On the surface, this doesn’t seem very hard. But there’s a lot of Relay “magic” going on. Lots of components define GraphQL fragments that themselves reference other fragments, and it’s not clear to me how Relay composes all that stuff together. If need be, I don’t mind replacing that magic with something easier to reason about, but it’s important not to require repetition all over the place.
