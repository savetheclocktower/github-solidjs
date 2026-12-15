'use strict';

var lib_views_timelineItems_headRefForcePushedEventView = require('../../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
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
require('../../../event-kit.js');
require('../../../helpers.js');
require('os');
require('events');
require('../../../lib/items/changed-file-item.js');
require('../../../lib/atom/uri-pattern.js');
require('url');
require('../../../lib/package-config.js');
require('../../../package-json.js');
require('../../../lib/items/file-patch-pane-item.js');
require('../../../lib/atom/base-pane-item.js');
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

describe('HeadRefForcePushedEventView', () => {
  let build = (o = {}) => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_timelineItems_headRefForcePushedEventView.default, {
      get item() {
        return {
          actor: o.actor === false ? null : {
            login: 'actor',
            avatarUrl: 'https://avatars.com/u/200'
          },
          beforeCommit: o.commits === false ? null : {
            oid: '000011112222'
          },
          afterCommit: o.commits === false ? null : {
            oid: '000022223333'
          },
          createdAt: '2018-07-02T09:00:00Z'
        };
      },
      get issueish() {
        return {
          headRefName: 'head-ref',
          headRepositoryOwner: {
            login: o.headOwner ?? 'head-repo-owner'
          },
          repository: {
            owner: {
              login: o.baseOwner ?? 'base-repo-owner'
            }
          }
        };
      }
    }));
    let find = selector => container.querySelector(selector);
    return {
      container,
      find,
      text: () => find('.head-ref-force-pushed-event').textContent
    };
  };
  it('renders all event data', () => {
    let {
      container,
      find,
      text
    } = build();
    let avatar = find('img.author-avatar');
    spec_helpers.assert.strictEqual(avatar.getAttribute('src'), 'https://avatars.com/u/200');
    spec_helpers.assert.strictEqual(avatar.getAttribute('title'), 'actor');
    spec_helpers.assert.strictEqual(find('.username').textContent, 'actor');
    spec_helpers.assert.match(text(), /force-pushed the head-repo-owner:head-ref/);
    spec_helpers.assert.deepEqual(Array.from(container.querySelectorAll('.sha'), n => n.textContent), ['00001111', '00002222']);
    spec_helpers.assert.strictEqual(find('.timeago').textContent, spec_views_timelineItems_timelineFakes.timeAgoText('2018-07-02T09:00:00Z'));
  });
  it('omits the branch prefix when the head and base repositories match', () => {
    spec_helpers.assert.match(build({
      headOwner: 'same',
      baseOwner: 'same'
    }).text(), /force-pushed the head-ref/);
  });
  it('renders with a missing actor and before and after commits', () => {
    let {
      find,
      text
    } = build({
      actor: false,
      commits: false
    });
    spec_helpers.assert.isNull(find('img.author-avatar'));
    spec_helpers.assert.strictEqual(find('.username').textContent, 'someone');
    spec_helpers.assert.isNull(find('.sha'));
    spec_helpers.assert.match(text(), /an old commit to a new commit/);
  });
});
