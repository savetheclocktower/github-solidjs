'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_utils_console = require('../../console.js');
var lib_utils_timer = require('../utils/timer.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[Accumulator]', {
  enabled: DEBUG
});
/**
 * Flattens an infinite query's pages into one list, and keeps fetching the next
 * page — `waitTimeMs` after the previous one arrives — until there are no
 * more. (GitHub paginates everything, but we want to show all of it.)
 *
 * The list updates in place as pages arrive or are refetched; nothing that
 * reads it is rebuilt.
 */
function useAccumulatedPages(query, locator, waitTimeMs) {
  // Fetch the next page once the current fetch settles. Re-runs whenever the
  // query's state changes, so a refetch (e.g., after an invalidation) resumes
  // pagination by itself.
  solid.createEffect(() => {
    if (!query.hasNextPage || query.isFetching) return;
    const timer = setTimeout(() => void query.fetchNextPage(), waitTimeMs);
    solid.onCleanup(() => clearTimeout(timer));
  });
  return solid.createMemo(() => query.data ? query.data.pages.flatMap(page => locator(page)) : []);
}
function Accumulator(props) {
  let refetchSub = new atom.Disposable();
  let debugName = () => props.debugName ?? '[unknown]';
  CONSOLE.log(debugName(), 'Props:', {
    ...props
  });
  const fetchNextPage = async () => {
    await props.query.fetchNextPage();
    attemptToLoadMoreTimer.schedule();
  };
  solid.onCleanup(() => attemptToLoadMoreTimer.unschedule());
  const attemptToLoadMore = () => {
    if (!props.query.hasNextPage || props.query.isFetchingNextPage) {
      return;
    }
    fetchNextPage();
  };
  let attemptToLoadMoreTimer = new lib_utils_timer(attemptToLoadMore, props.waitTimeMs);
  solid.createEffect(solid.on(() => props.waitTimeMs, newValue => {
    let wasPending = attemptToLoadMoreTimer.isPending;
    attemptToLoadMoreTimer?.unschedule();
    attemptToLoadMoreTimer = new lib_utils_timer(attemptToLoadMore, newValue);
    if (wasPending) {
      attemptToLoadMoreTimer.schedule();
    }
  }));
  const resultBatch = solid.createMemo(() => {
    let results = [];
    CONSOLE.log(debugName(), 'building result batch… isSuccess?', props.query.isSuccess);
    if (!props.query.isSuccess) return results;
    for (let page of props.query.data.pages) {
      let pageResults = props.locator(page);
      results.push(...pageResults);
    }
    CONSOLE.log(debugName(), 'has result batch:', results);
    return results;
  });
  solid.onMount(() => {
    refetchSub?.dispose();
    refetchSub = props.onDidRefetch(attemptToLoadMore);
  });
  solid.onCleanup(() => {
    refetchSub?.dispose();
  });
  let renderedChildren = solid.createMemo(() => {
    return props.children(props.query.error, resultBatch(), props.query.hasNextPage);
  });
  // Return the memo's *accessor* so later pages reach the children; returning
  // `renderedChildren()` would only ever show the first (empty) render.
  return web.memo(renderedChildren);
}

exports.default = Accumulator;
exports.useAccumulatedPages = useAccumulatedPages;
