# Mutations

Mutations alter data on the site. Examples:

- Creating a repository
- Adding a PR review
- Adding a comment to a PR review
- Reacting with an emoji

In Atom’s `github` package, mutations are handled by [Relay](https://relay.dev/) and had some extra sauce to provide _optimistic updates_ (more on that below).

In Pulsar’s `github` package rewrite, mutations are handled by [TanStack Query](https://tanstack.com/query/latest/).

## Mutations with the GitHub API

The [GitHub API schema](https://www.npmjs.com/package/@octokit/graphql-schema) types in TypeScript do most of the work of determining the expected inputs and outputs. Some of these endpoints might strike you as overly elaborate, but then you can do some pretty complex stuff within the API, so it’s not unwarranted.

## Mutations in TanStack Query

Mutations are represented as _attempts_ to alter data via an API. Those attempts can succeed, fail, or be pending.

One way that a mutation can be pending _indefinitely_ is if we don’t think the user has any internet access. This tends to be detected automatically via the standard browser APIs, but we could also override this online/offline detection if we thought we had a better method.

The upside of offline detection is that mutations can be _paused_ and resumed at a later date.

## Optimistic updates

Suppose you write and submit a comment on a PR while your internet is being flaky. When you click <kbd>Submit</kbd>, we make the request in the background, but we should also “optimistically” update the user interface to make it appear as though your comment has already been submitted.

Atom’s `github` package does this via the `UserStore` — it creates “dummy” API responses that are treated (nearly) identically to the real thing by the UI layer.

We can do a similar thing with TanStack query. Typically you’d update the UI when you receive a response from the API, but the `onMutate` callback of a mutation fires as soon as you trigger the mutation — making it the ideal place to put some placeholder content and get the UI to update sooner. When the real response arrives, the placeholder can swap itself out.
