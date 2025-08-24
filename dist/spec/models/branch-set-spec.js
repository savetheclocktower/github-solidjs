'use strict';

var lib_models_branch = require('../../lib/models/branch.js');
var lib_gitPromptServer = require('../../worker-manager.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../_commonjsHelpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../solid.js');
require('../../lib/atom/pane-item.js');
require('../../web.js');
require('../../lib/items/stub-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../../lib/views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('net');
require('../../lib/models/author.js');
require('../../lib/models/patch/file.js');
require('../../lib/utils/console.js');
require('../../tslib.es6.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index4.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/models/model-observer.js');

describe('BranchSet', () => {
  it('earmarks HEAD', () => {
    const bs = new lib_gitPromptServer.BranchSet();
    bs.add(new lib_models_branch.default('foo'));
    bs.add(new lib_models_branch.default('bar', lib_models_branch.default.createRemoteTracking('upstream/bar', 'upstream', 'refs/heads/bar')));
    const current = new lib_models_branch.default('currentBranch', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true);
    bs.add(current);
    expect(current === bs.getHeadBranch()).toBe(true);
  });
  it('returns a NULL_BRANCH if no ref is HEAD', () => {
    const bs = new lib_gitPromptServer.BranchSet();
    bs.add(new lib_models_branch.default('foo'));
    bs.add(new lib_models_branch.default('bar', lib_models_branch.default.createRemoteTracking('upstream/bar', 'upstream', 'refs/heads/bar')));
    expect(bs.getHeadBranch().isPresent()).toBe(false);
  });
  describe('getPullTargets() and getPushSources()', function () {
    // let bs, bar, baz, boo, sharedUpPush, sharedUp, sharedPush;
    let bs;
    let bar;
    let baz;
    let boo;
    let sharedUpPush;
    let sharedUp;
    let sharedPush;
    beforeEach(function () {
      bs = new lib_gitPromptServer.BranchSet();
      // A branch with no upstream or push target
      bs.add(new lib_models_branch.default('foo'));
      // A branch with a consistent upstream and push
      bar = new lib_models_branch.default('bar', lib_models_branch.default.createRemoteTracking('upstream/bar', 'upstream', 'refs/heads/bar'));
      bs.add(bar);
      // A branch with an upstream and push that use some weird-ass refspec
      baz = new lib_models_branch.default('baz', lib_models_branch.default.createRemoteTracking('origin/baz', 'origin', 'refs/heads/remotes/wat/boop'));
      bs.add(baz);
      // A branch with an upstream and push that differ
      boo = new lib_models_branch.default('boo', lib_models_branch.default.createRemoteTracking('upstream/boo', 'upstream', 'refs/heads/fetch-from-here'), lib_models_branch.default.createRemoteTracking('origin/boo', 'origin', 'refs/heads/push-to-here'));
      bs.add(boo);
      // Branches that fetch and push to the same remote ref as other branches
      sharedUpPush = new lib_models_branch.default('shared/up/push', lib_models_branch.default.createRemoteTracking('upstream/shared/up/push', 'upstream', 'refs/heads/shared/up'), lib_models_branch.default.createRemoteTracking('origin/shared/up/push', 'origin', 'refs/heads/shared/push'));
      bs.add(sharedUpPush);
      sharedUp = new lib_models_branch.default('shared/up', lib_models_branch.default.createRemoteTracking('upstream/shared/up', 'upstream', 'refs/heads/shared/up'));
      bs.add(sharedUp);
      sharedPush = new lib_models_branch.default('shared/push', lib_models_branch.default.createRemoteTracking('origin/shared/push', 'origin', 'refs/heads/shared/push'));
      bs.add(sharedPush);
    });
    it('returns empty results for an unknown remote', () => {
      expect(bs.getPullTargets('unknown', 'refs/heads/bar').length).toBe(0);
      expect(bs.getPushSources('unknown', 'refs/heads/bar').length).toBe(0);
    });
    it('returns empty results for an unknown ref', () => {
      expect(bs.getPullTargets('upstream', 'refs/heads/unknown').length).toBe(0);
      expect(bs.getPushSources('origin', 'refs/heads/unknown').length).toBe(0);
    });
    it('locates branches that fetch from a remote ref', () => {
      expect(bs.getPullTargets('upstream', 'refs/heads/bar')).toEqual([bar]);
    });
    it('locates multiple branches that fetch from the same ref', function () {
      expect(bs.getPullTargets('upstream', 'refs/heads/shared/up')).toEqual([sharedUpPush, sharedUp]);
    });
    it('locates branches that push to a remote ref', () => {
      expect(bs.getPushSources('origin', 'refs/heads/push-to-here')).toEqual([boo]);
    });
    it('locates multiple branches that push to the same ref', function () {
      expect(bs.getPushSources('origin', 'refs/heads/shared/push')).toEqual([sharedUpPush, sharedPush]);
    });
  });
});
