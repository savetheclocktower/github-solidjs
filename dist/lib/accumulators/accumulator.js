'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
var lib_utils_console = require('../../console.js');
var lib_utils_timer = require('../utils/timer.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[Accumulator]', {
  enabled: DEBUG
});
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
  return renderedChildren();
}

module.exports = Accumulator;
