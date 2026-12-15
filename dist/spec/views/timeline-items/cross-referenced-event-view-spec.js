'use strict';

var index = require('../../../index5.js');
var lib_views_timelineItems_crossReferencedEventView = require('../../../lib/views/timeline-items/cross-referenced-event-view.js');
var spec_helpers = require('../../helpers.js');
var spec_render = require('../../render.js');
var solid = require('../../../solid.js');
require('../../../_commonjsHelpers.js');
require('../../../web.js');
require('../../../lib/atom/octicon.js');
require('../../../index2.js');
require('../../../lib/graphql/index.js');
require('../../../graphql.web.js');
require('../../../lib/views/issueish-badge.js');
require('../../../lib/views/issueish-link.js');
require('url');
require('../../../lib/items/issueish-detail-item.js');
require('../../../lib/atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../../lib/atom/uri-pattern.js');
require('../../../lib/package-config.js');
require('../../../package-json.js');
require('../../../lib/solid-setup.js');
require('@electron/remote');
require('atom');
require('../../../dedent.js');
require('electron');
require('../../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../../helpers.js');
require('os');
require('events');
require('../../../lib/items/changed-file-item.js');
require('../../../lib/items/file-patch-pane-item.js');
require('../../../lib/models/author.js');
require('../../../lib/get-repo-pipeline-manager.js');
require('../../../lib/action-pipeline.js');
require('../../../composite-git-strategy.js');
require('../../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../../lib/git-prompt-server.js');
require('net');
require('../../../lib/git-temp-dir.js');
require('../../../lib/git-worker.js');
require('../../../lib/models/command-config.js');
require('crypto');
require('../../../lib/models/patch/file.js');
require('../../../lib/models/branch-set.js');
require('../../../lib/models/branch.js');
require('../../../lib/models/commit.js');
require('../../../lib/models/patch/builder.js');
require('../../../console.js');
require('../../../lib/models/patch/file-patch.js');
require('../../../lib/models/patch/patch.js');
require('../../../lib/models/patch/hunk.js');
require('../../../lib/models/patch/region.js');
require('../../../lib/models/patch/multi-file-patch.js');
require('../../../lib/models/patch/patch-buffer.js');
require('../../../lib/models/operation-states.js');
require('../../../lib/models/remote-set.js');
require('../../../lib/models/remote.js');
require('../../../lib/models/endpoint.js');
require('../../../lib/models/repository-states/cache/keys.js');
require('../../../lib/views/git-timings-view.js');
require('../../../lib/models/file-system-change-observer.js');
require('../../../lib/models/event-logger.js');
require('../../../lib/models/repository.js');
require('../../../index4.js');
require('../../../lib/models/repository-states/absent.js');
require('../../../lib/models/repository-states/absent-guess.js');
require('../../../lib/models/repository-states/loading.js');
require('../../../lib/models/repository-states/loading-guess.js');
require('../../../lib/models/repository-states/cloning.js');
require('../../../lib/models/repository-states/destroyed.js');
require('../../../lib/models/repository-states/empty.js');
require('../../../lib/models/repository-states/initializing.js');
require('../../../lib/models/repository-states/present.js');
require('../../../discard-history.js');
require('../../../lib/models/discard-history-stores.js');
require('../../../lib/models/workspace-change-observer.js');
require('../../../lib/models/repository-states/too-large.js');
require('../../../lib/models/repository-states/untrusted-config.js');
require('../../../lib/models/repository-states/untrusted.js');
require('../../../lib/models/repository-states/untrusted-owner.js');
require('../../utils.js');
require('../../../index3.js');
require('../../../lib/atom-environment.js');

// Port change: the link has no `href` (nor did the original's); it opens the
// issueish in a pane on click, so the cases check what it opens.
describe('CrossReferencedEventView', () => {
  /** Clicks `link`; returns the URI it asked the workspace to open. */
  let openedBy = link => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}));
    index.fireEvent.click(link);
    return String(open.mostRecentCall?.args[0]);
  };
  let build = ({
    isCrossRepository = true,
    number = 5,
    isPrivate = false
  } = {}) => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timelineItems_crossReferencedEventView.default, {
      item: {
        id: 'e0',
        isCrossRepository,
        source: {
          __typename: 'PullRequest',
          number,
          title: 'the title',
          url: `https://github.com/aaa/bbb/pull/${number}`,
          prState: 'MERGED',
          repository: {
            name: 'repo',
            isPrivate,
            owner: {
              login: 'owner'
            }
          }
        }
      }
    }));
    return selector => container.querySelector(selector);
  };
  it('renders cross-reference data for a cross-repository reference', () => {
    let find = build();
    spec_helpers.assert.strictEqual(find('.cross-referenced-event-label-title').textContent, 'the title');
    let link = find('.cross-referenced-event-label-number');
    spec_helpers.assert.strictEqual(link.textContent, 'owner/repo#5');
    spec_helpers.assert.include(openedBy(link), '/aaa/bbb/5');
    spec_helpers.assert.isNull(find('.cross-referenced-event-private'));
    spec_helpers.assert.isNotNull(find('.icon-git-merge'));
    spec_helpers.assert.match(find('.github-IssueishBadge').textContent, /merged/);
  });
  it('renders a shorter issueish reference number for intra-repository references', () => {
    let link = build({
      isCrossRepository: false,
      number: 6
    })('.cross-referenced-event-label-number');
    spec_helpers.assert.strictEqual(link.textContent, '#6');
    spec_helpers.assert.include(openedBy(link), '/aaa/bbb/6');
  });
  it('renders a lock on references from private sources', () => {
    spec_helpers.assert.isNotNull(build({
      isPrivate: true
    })('.cross-referenced-event-private .icon-lock'));
  });
});
