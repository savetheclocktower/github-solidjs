'use strict';

var lib_views_timelineItems_crossReferencedEventsView = require('../../../lib/views/timeline-items/cross-referenced-events-view.js');
var spec_helpers = require('../../helpers.js');
var spec_render = require('../../render.js');
var spec_views_timelineItems_timelineFakes = require('./timeline-fakes.js');
var solid = require('../../../solid.js');
require('../../../web.js');
require('../../../lib/atom/octicon.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../lib/graphql/index.js');
require('../../../graphql.web.js');
require('../../../lib/views/time-ago.js');
require('../../../moment.js');
require('../../../lib/views/timeline-items/cross-referenced-event-view.js');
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
require('../../../index5.js');
require('../../../index3.js');
require('../../../lib/atom-environment.js');

describe('CrossReferencedEventsView', () => {
  let node = (o = {}) => {
    let repository = {
      name: o.name ?? 'bbb',
      isPrivate: false,
      owner: {
        login: o.owner ?? 'aaa'
      }
    };
    return {
      id: Math.random().toString(),
      referencedAt: '2018-07-02T09:00:00Z',
      isCrossRepository: o.isCrossRepository ?? true,
      actor: {
        login: o.login ?? 'me',
        avatarUrl: o.avatarUrl ?? 'https://avatars.com/u/1'
      },
      source: {
        __typename: o.typename ?? 'PullRequest',
        number: 1,
        title: 't',
        url: 'https://github.com/aaa/bbb/pull/1',
        prState: 'OPEN',
        issueState: 'OPEN',
        repository
      }
    };
  };
  let build = nodes => spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timelineItems_crossReferencedEventsView.default, {
    nodes: nodes
  })).container;
  it('renders a child component for each grouped child event', () => {
    spec_helpers.assert.lengthOf(build([node(), node(), node()]).querySelectorAll('.cross-referenced-event'), 3);
  });
  it('generates a summary based on a single pull request cross-reference', () => {
    let container = build([node({
      owner: 'aaa',
      name: 'bbb'
    })]);
    let avatar = container.querySelector('img.author-avatar');
    spec_helpers.assert.strictEqual(avatar.getAttribute('src'), 'https://avatars.com/u/1');
    spec_helpers.assert.strictEqual(avatar.getAttribute('title'), 'me');
    spec_helpers.assert.strictEqual(container.querySelector('strong').textContent, 'me');
    let header = container.querySelector('.cross-referenced-event-header').textContent;
    spec_helpers.assert.match(header, /referenced this from a pull request in aaa\/bbb/);
    spec_helpers.assert.strictEqual(container.querySelector('.cross-referenced-event-header .timeago').textContent, spec_views_timelineItems_timelineFakes.timeAgoText('2018-07-02T09:00:00Z'));
  });
  it('generates a summary based on a single issue cross-reference', () => {
    let container = build([node({
      typename: 'Issue',
      login: 'you',
      avatarUrl: 'https://avatars.com/u/2',
      owner: 'ccc',
      name: 'ddd'
    })]);
    spec_helpers.assert.strictEqual(container.querySelector('img.author-avatar').getAttribute('title'), 'you');
    spec_helpers.assert.strictEqual(container.querySelector('strong').textContent, 'you');
    spec_helpers.assert.match(container.querySelector('.cross-referenced-event-header').textContent, /referenced this from an issue in ccc\/ddd/);
  });
  it('omits the head repository blurb if the reference is not cross-repository', () => {
    let container = build([node({
      typename: 'Issue',
      owner: 'ccc',
      name: 'ddd',
      isCrossRepository: false
    })]);
    spec_helpers.assert.notMatch(container.querySelector('.cross-referenced-event-header').textContent, /in ccc\/ddd/);
  });
});
