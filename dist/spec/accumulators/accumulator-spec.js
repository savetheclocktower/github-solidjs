'use strict';

var index = require('../../index3.js');
var lib_accumulators_accumulator = require('../../lib/accumulators/accumulator.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');
require('../../lib/atom-environment.js');

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
describe('useAccumulatedPages', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });
  /**
   * Renders the hook over an infinite query whose pages come from `pages`
   * (an error instance makes that page fail). Records each page fetched.
   */
  function build(pages, waitTimeMs = 0) {
    let fetched = [];
    let results;
    let query;
    function Probe() {
      query = index.z(() => ({
        queryKey: ['accumulator-spec'],
        initialPageParam: 0,
        queryFn: async ({
          pageParam
        }) => {
          fetched.push(pageParam);
          let page = pages[pageParam];
          if (page instanceof Error) throw page;
          return page;
        },
        getNextPageParam: last => last.next
      }));
      results = lib_accumulators_accumulator.useAccumulatedPages(query, page => page.items, waitTimeMs);
      return null;
    }
    let rendered = spec_render.renderWithPulsar(() => solid.createComponent(Probe, {}));
    return {
      ...rendered,
      fetched,
      results: () => results(),
      query: () => query
    };
  }
  it('accepts an already-complete single page of results', async () => {
    let {
      results,
      fetched,
      query
    } = build([{
      items: [1, 2, 3],
      next: null
    }]);
    await spec_helpers.waitForCondition(() => results().length > 0, 'the first page');
    spec_helpers.assert.deepEqual(results(), [1, 2, 3]);
    await wait(20);
    spec_helpers.assert.deepEqual(fetched, [0]);
    spec_helpers.assert.isFalse(query().hasNextPage);
  });
  it('continues to paginate and accumulate results', async () => {
    let {
      results,
      fetched
    } = build([{
      items: [1, 2, 3],
      next: 1
    }, {
      items: [4, 5, 6],
      next: 2
    }, {
      items: [7, 8, 9],
      next: null
    }]);
    await spec_helpers.waitForCondition(() => results().length === 9, 'all three pages');
    spec_helpers.assert.deepEqual(results(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    await wait(20);
    spec_helpers.assert.deepEqual(fetched, [0, 1, 2]);
  });
  it('waits waitTimeMs before fetching each next page', async () => {
    let {
      results,
      fetched
    } = build([{
      items: [1],
      next: 1
    }, {
      items: [2],
      next: null
    }], 200);
    await spec_helpers.waitForCondition(() => results().length === 1, 'the first page');
    await wait(50);
    spec_helpers.assert.deepEqual(fetched, [0]);
    await spec_helpers.waitForCondition(() => results().length === 2, 'the second page');
  });
  it('stops paginating when it is unmounted', async () => {
    let {
      results,
      fetched,
      unmount
    } = build([{
      items: [1],
      next: 1
    }, {
      items: [2],
      next: null
    }], 100);
    await spec_helpers.waitForCondition(() => results().length === 1, 'the first page');
    unmount();
    await wait(200);
    spec_helpers.assert.deepEqual(fetched, [0]);
  });
  it('does not keep retrying a page that fails', async () => {
    spyOn(console, 'error');
    let {
      fetched,
      query
    } = build([{
      items: [1],
      next: 1
    }, new Error('nope')], 10);
    await spec_helpers.waitForCondition(() => fetched.length >= 2, 'the second page to be attempted');
    await spec_helpers.waitForCondition(() => !query().isFetching, 'the failed fetch to settle');
    await wait(200);
    spec_helpers.assert.deepEqual(fetched, [0, 1]);
  });
  it('resumes paginating after a failed page once a refetch succeeds', async () => {
    spyOn(console, 'error');
    let pages = [{
      items: [1],
      next: 1
    }, new Error('nope'), {
      items: [3],
      next: null
    }];
    let {
      results,
      fetched,
      query
    } = build(pages, 10);
    await spec_helpers.waitForCondition(() => fetched.length >= 2, 'the second page to be attempted');
    await spec_helpers.waitForCondition(() => !query().isFetching, 'the failed fetch to settle');
    pages[1] = {
      items: [2],
      next: 2
    };
    await query().refetch();
    await spec_helpers.waitForCondition(() => results().length === 3, 'all three pages');
    spec_helpers.assert.deepEqual(results(), [1, 2, 3]);
  });
});
