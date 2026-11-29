These are miscellaneous notes I took while converting this package from ancient React to modern Solid.

## React vs. Solid

### `RefHolder` is not necessary

A lot of code was written to work around the fact that, in React, child components do not have access to their parent refs at render time. So `RefHolder` was created as a way of reserving slots for those refs.

In Solid, this is not an issue.

### `StubItem` does not need to exist

In Solid, rendering pane items is much simpler: declare a class that implements `AbstractPaneItem` and have it render a specific component into its root element. This was another example of how React required work to be deferred when deferral would not be necessary under a different framework.

### `ModelObserver` does not need to exist

Model objects follow Pulsar’s pattern of broadcasting state changes via `onDid*` callbacks. Solid re-renders when signals change. So something needs to wire up those callbacks to signals.

That something is `useModelValue`. The same pattern would’ve been present in React, more or less, had we simply converted this package to use modern React.

#### `useModelValue`

Binds a piece of state to a Solid signal and schedules updates to that state via an `onDid*` callback.

#### `useModelResource`

Like `useModelValue`, but for async state retrieval (from a remote server or via an external command like `git status`) in the style of `createResource`.

#### `useModelSubscription`

Like `useModelValue`, but triggers an effect rather than keeping a state.

### Things are simpler now without Relay

It might’ve been state-of-the-art in the middle of the last decade, but Relay mainly just imposed a lot of boilerplate.

This was most evident in the accumulators for assembling all the various paginated resources associated with pull requests. We were able to replace those accumulators with a set of Solid hooks and cut down on lots of repetition in the meantime.

Perhaps surprisingly, we didn’t replace Relay with another monolith, but instead with three separate pieces that happen to work well together:

- `@urql/core` handles the machinery of making GraphQL requests.
- `gql.tada` handles static analysis and type-checking of GraphQL fragments.
- `@tanstack/solid-query` handles the caching layer and gives us a way to refetch requests imperatively.

### Fewer HOCs

React code in a pre-hooks universe looks utterly bizarre to 2020s eyes. It’s easy to forget how “wrap it in a component” was the solution for everything. In this codebase it’s exemplified by `FooContainer` rendering `FooController` rendering `FooView`.

This could probably be simplified further! The port mainly preserved all this structure and realized simplicity in other ways. But this would be good to revisit.

## Miscellaneous

### `WorkerManager` was overkill (we think)

In the original `github` package, Git commands were designed to run in a worker process. But the worker process was itself an instance of an Electron renderer process. It wasn’t clear to me at the time — and still isn’t clear to me now — why that could not have been an ordinary Node worker. This approach was justified by performance concerns that are not likely to be relevant in 2026.

We’ve replaced `WorkerManager` with a simpler approach that uses a Node worker process.
