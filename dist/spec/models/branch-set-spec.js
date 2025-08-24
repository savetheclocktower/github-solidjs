'use strict';

var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
require('util');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('assert');
require('path');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../lib/models/author.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');

describe('BranchSet', () => {
  it('earmarks HEAD', () => {
    const bs = new lib_models_branchSet();
    bs.add(new lib_models_branch.default('foo'));
    bs.add(new lib_models_branch.default('bar', lib_models_branch.default.createRemoteTracking('upstream/bar', 'upstream', 'refs/heads/bar')));
    const current = new lib_models_branch.default('currentBranch', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true);
    bs.add(current);
    expect(current === bs.getHeadBranch()).toBe(true);
  });
  it('returns a NULL_BRANCH if no ref is HEAD', () => {
    const bs = new lib_models_branchSet();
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
      bs = new lib_models_branchSet();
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
