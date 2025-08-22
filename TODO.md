

## Architectural

* [x] React needed `RefHolder`s because of the order in which components rendered. SolidJS does not need `RefHolder`s. They have been almost 100% eliminated from the codebase!
* [ ] Model management is needlessly complicated. `Repository` instances transition between various states; over-engineered `ModelObserver` instances and `ObserveModel` HOCs do a lot of work that could be vastly simplified. Right now it’s very, very hard to reason about, and reactivity seems to be hacked in instead of a natural consequence of the system.
* [ ] The package uses heavy renderer processes for its worker pool! Haven’t dug deep into what actually happens in these workers, but I assume they just run `GitShellOutStrategy` jobs… in which case they could be replaced with a pool of bare `node` processes (or, presumably, web workers, though simple `node` processes should be the first thing we try).

## Views

* [ ] Figure out focus management. The existing package has great keyboard support and we don’t want to regress that; but it relies heavily on the ability to treat components as class instances and to refer to data defined statically on the component itself. (This might be easily adaptable to an approach where we annotate the function name itself with extra props, but we should investigate all possible approaches in case there’s something simpler. We should also lean into native browser APIs if it makes sense; for instance, `showModalDialog` is great because it includes implicit focus management.)

## GitHub API

* [ ] Figure out a vastly simpler way of doing GraphQL queries. It’s 2025 and we don’t need HOCs or any of the Relay baggage.
