# GraphQL queries

Nearly all of the interaction with GitHub is done via GraphQL requests.

In Atom’s `github` package, this is handled by [Relay](https://relay.dev/) and all of its associated voodoo.

In Pulsar’s `github` package, this is handled in much more manual fashion by [`@octokit/graphql`](https://www.npmjs.com/package/@octokit/graphql) and [TanStack Query](https://tanstack.com/query/latest/).

## GraphQL snippets

You might notice that the GraphQL for each component is generally co-located alongside the thing that needs it. That’s great except for the fact that there are lots of internal cross-references, and GraphQL queries routinely define fragments that can be used to cut down on redundancy.

Relay handled this through voodoo. It used its own Babel plugin to scan for GraphQL snippets and resolve all these internal references, with the end result being generated files that were used instead of the GraphQL.

Now that the codebase is in TypeScript, I admit I’m tempted by the idea of a compilation step that extracts accurate type definitions for the GraphQL queries; fragment management would be yet another upside to this approach. I won’t rule it out in the future, but for now I think it’s just too magical of a behavior.

Instead, I’ve been exposing those fragments as exports in their respective files. If a GraphQL snippet references a fragment, it should also import that fragment declaration and include it at the top of the snippet.
