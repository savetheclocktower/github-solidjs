# Accumulators

Accumulators have one specialized purpose: to handle the complexity of paginating through resources.

To use an example: opening a PR in the Pulsar repo triggers over 100 status checks! This is unusually high for a GitHub project. You are able to look up the outcomes of those status checks within Pulsar, but we don’t ask for all 100+ at once.

Instead, we ask for 25 at a time. There are various strategies in web apps for detecting when the next page of data should be fetched, but in many cases the `github` package simply waits a half-second and then requests the next page of a resource automatically.

## Existing / Replacement

In Atom’s `github` package, accumulators are handled by [Relay](https://relay.dev/) and some fancy higher-order components that are a bit hard to follow.

In Pulsar’s `github` package, accumulators are handled by [TanStack Query](https://tanstack.com/query/latest/) and its `useInfiniteQuery` function.

## Accumulators with the GitHub API

GitHub’s paginated resources largely follow the same pattern:

- Whenever you ask for data that arrives in slices instead of all at once, you’ll get the initial number of results (often configurable)… and then the response data will have a `pageInfo` section.
- That `pageInfo` contains `hasNextPage` and `hasPreviousPage` booleans, plus optional `endCursor` and `startCursor` fields. These tell you which records to use as reference points when you fetch next/previous pages, respectively.

## Accumulators in TanStack Query

TanStack Query has a function called `useQuery` that’s pretty easy to wrap your head around:

- Define a function that returns an async result (like an API method).
- Instead of calling it directly, define it within `useQuery`. Give it a unique cache key and tell it how to handle error responses…
- …and now you’ve got a caching layer that can be configured to reuse data rather than request it from scratch every time.

Queries are a pretty simple way to ask for data from a React/SolidJS view component as an alternative to hard-to-understand HOC strategies that are now widely considered anti-patterns.

### But you were talking about `useInfiniteQuery`…

…yeah, it’s nowhere near as intuitive. It’s built on top of `useQuery` but has way more features.

```ts
// Imagine a paginated API that had `limit` and `cursor` fields.
async function getResultsFromAPI(count, cursor = null) {
  let results = await api.results.get({
    recordCount: count,
    recordCursor: cursor
  });
}

// Every time you get a result…
let page1 = await getResultsFromAPI(25);

// …the response will have the metadata you need in order to fetch the next
// page.
let { pageInfo } = page1;
let page2 = await getResultsFromAPI(25, pageInfo.endCursor);
```

`useInfiniteQuery` is like `useQuery`, but it expects its responses to be paginated slices of a whole. It will keep each page separate in storage and allow you to easily retrieve any page’s data, combine all pages’ data into a larger list, or trigger the fetching of the next or previous page:

```ts
function useResultsInfiniteQuery() {
  let baseParams = { recordCount: 25, recordCursor: null };
  return useInfiniteQuery(() => ({
    // In `@tanstack/query`, query keys are arrays of string literals, like
    // ['results', 'paginated']. We use one layer of indirection here so that
    // we don't have to look up the exact structure every time… and in order
    // to avoid misspellings and typos.
    queryKey: KEYS.paginatedResource,
    // `queryFn` is where we do the page-fetching. But what is `pageParam` and
    // where does it come from?
    queryFn({ pageParam }) {
      return api.results.get(pageParam);
    },
    // On the first page it uses the parameters we tell it to (or none at all
    // by default)…
    initialPageParam: baseParams,
    // …and on subsequent pages, we can use the last result we got to determine
    // if there's another page to load.
    getNextPageParam(lastPage) {
      if (!lastPage.pageInfo.hasNextPage) {
        // Returning `undefined` from this function tells `@tanstack/query`
        // that there are no more pages to load in this direction.
        return undefined;
      }
      //  Otherwise let's build a new page of params!
      let cursor = lastPage.pageInfo.endCursor;
      // What we return here will be present as the `pageParam` option within
      // `queryFn`…
      return { ...baseParams, recordCursor: cursor };
    }
  }));
}

// Later, in a component…
const query = useResultsInfiniteQuery();
// wait `query.isSuccess`, then do…
query.data;
// …and you'll get an object with a `pages` collection, where each entry
// contains the data for that page.

// If something needs to trigger a new page load, call…
query.fetchNextPage();
```

So that’s all pretty standard. And as is the case with most modern pagination styles, the user doesn’t necessarily look at only one page at a time; the second page’s results are _added_ to the first, and the third page’s results are added to the first two.

The base `Accumulator` component thus needs

- A `query` object (a return value from `useInfiniteQuery`)
- A way to turn each page’s results into the exact list of items we care about
- How long to wait between page requests

It then combines all pages’ results into one big list and passes it to its sole component child: a _function_ that should return JSX. The function accepts a query error (if any), the results list, and whether there’s a subsequent page of results.

## Accumulators in this codebase

Consider the act of viewing a pull request:

- Each pull request has multiple status checks, or “check suites,” as GitHub puts it.
- Each check suite can have multiple runs.
- Each pull request can have arbitrarily many reviews.
- Each PR review can have arbitrarily many threads.
- Each PR review thread can have arbitrarily many comments.
- Kits, cats, sacks, and wives — [how many were going to St. Ives](https://en.wikipedia.org/wiki/As_I_was_going_to_St_Ives)?

So there’s no way that this can be managed with just one infinite query — you need one such query for each thing that there can be arbitrarily many of. This despite the fact that all the _initial_ data we need — the first pages of results for everything — can be fetched with the initial query, since we’re using GraphQL.

So here’s how that’s done:

- `ReviewSummariesAccumulator` manages pagination of the PR reviews.
- For each review summary, a `ReviewThreadsAccumulator` manages pagination of that review’s threads.
- For each review thread, a `ReviewCommentsAccumulator` manages pagination of the thread’s comments.
- The `AggregatedReviewsContainer` has the job of _nesting_ all of these accumulators and combining their results so that, once the data reaches the consumer, it’s all neatly organized.

Each of the smaller accumulators issues its own paginated queries with more targeted GraphQL snippets. Technically, they don’t need to make a query for the first page, since we already retrieved that data; if we want to be _especially_ clever about it, we can “seed” that initial page of data by manually storing it in the query cache under each sub-query’s key, but that’s a stretch goal at this point.

As for the check suites and check runs: thankfully, those go on a different tab of the PR view, so they don’t need to be aggregated along with the rest of the data.

## How it's done now: hooks, not nested components

The reviews, threads, and comments accumulators are hooks (`useReviewSummaries`, `useReviewThreads`, `useReviewComments`), built on `useAccumulatedPages` in `accumulator.tsx`, which flattens an infinite query's pages and keeps fetching the next page until there are none left. `useAggregatedReviews` (in `containers/aggregated-reviews-container.tsx`) combines them:

- The variable number of per-thread comment queries comes from Solid's `mapArray`: one `useReviewComments` per thread, created when the thread appears and disposed when it goes away. Nothing else is rebuilt when one thread's comments change.
- Every query is keyed under `KEYS.reviewAll(prId)`, so a review mutation refetches all of it with one invalidation, and `useAccumulatedPages` resumes pagination by itself afterward.

The earlier version nested a render-prop component per level, and one per *thread*, recursively. In Solid, every new page rebuilt everything below it.

The check-suites and check-runs accumulators still use the `Accumulator` component, and should move to `useAccumulatedPages` the same way.

Still a stretch goal: seed each level's first page from the parent query (which already fetched it, via the fragments) as `initialData`, to skip three requests on first render.
