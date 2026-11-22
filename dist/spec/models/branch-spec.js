'use strict';

var lib_models_branch = require('../../lib/models/branch.js');

describe('Branch', () => {
  it('creates a branch with no upstream', () => {
    const b = new lib_models_branch.default('feature');
    expect(b.getName()).toBe('feature');
    expect(b.getShortRef()).toBe('feature');
    expect(b.getFullRef()).toBe('refs/heads/feature');
    expect(b.getRemoteName()).toBe('');
    expect(b.getRemoteRef()).toBe('');
    expect(b.getShortRemoteRef()).toBe('');
    expect(b.getSha()).toBe('');
    expect(b.getUpstream().isPresent()).toBe(false);
    expect(b.getPush().isPresent()).toBe(false);
    expect(b.isHead()).toBe(false);
    expect(b.isDetached()).toBe(false);
    expect(b.isRemoteTracking()).toBe(false);
    expect(b.isPresent()).toBe(true);
  });
  it('creates a branch with an upstream', () => {
    const upstream = new lib_models_branch.default('upstream');
    const b = new lib_models_branch.default('feature', upstream);
    expect(b.getUpstream()).toBe(upstream);
    expect(b.getPush()).toBe(upstream);
  });
  // TODO: Failure!
  it('creates a branch with separate upstream and push destinations', () => {
    const upstream = new lib_models_branch.default('upstream');
    const push = new lib_models_branch.default('push');
    const b = new lib_models_branch.default('feature', upstream, push);
    expect(b.getUpstream()).toBe(upstream);
    expect(b.getPush()).toBe(push);
  });
  it('creates a head branch', () => {
    const b = new lib_models_branch.default('current', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true);
    expect(b.isHead()).toBe(true);
  });
  it('creates a detached branch', () => {
    const b = lib_models_branch.default.createDetached('master~2');
    expect(b.isDetached()).toBe(true);
    expect(b.getFullRef()).toEqual('');
  });
  it('creates a remote tracking branch', () => {
    const b = lib_models_branch.default.createRemoteTracking('refs/remotes/origin/feature', 'origin', 'refs/heads/feature');
    expect(b.isRemoteTracking()).toBe(true);
    expect(b.getFullRef()).toBe('refs/remotes/origin/feature');
    expect(b.getShortRemoteRef()).toBe('feature');
    expect(b.getRemoteName()).toBe('origin');
    expect(b.getRemoteRef()).toBe('refs/heads/feature');
  });
  it('getShortRef() truncates the refs/<type> prefix from a ref', () => {
    expect(new lib_models_branch.default('refs/heads/feature').getShortRef()).toBe('feature');
    expect(new lib_models_branch.default('heads/feature').getShortRef()).toBe('feature');
    expect(new lib_models_branch.default('feature').getShortRef()).toBe('feature');
  });
  it('getFullRef() reconstructs the full ref name', () => {
    expect(new lib_models_branch.default('refs/heads/feature').getFullRef()).toBe('refs/heads/feature');
    expect(new lib_models_branch.default('heads/feature').getFullRef()).toBe('refs/heads/feature');
    expect(new lib_models_branch.default('feature').getFullRef()).toBe('refs/heads/feature');
    const r0 = lib_models_branch.default.createRemoteTracking('refs/remotes/origin/feature', 'origin', 'refs/heads/feature');
    expect(r0.getFullRef()).toBe('refs/remotes/origin/feature');
    const r1 = lib_models_branch.default.createRemoteTracking('remotes/origin/feature', 'origin', 'refs/heads/feature');
    expect(r1.getFullRef()).toBe('refs/remotes/origin/feature');
    const r2 = lib_models_branch.default.createRemoteTracking('origin/feature', 'origin', 'refs/heads/feature');
    expect(r2.getFullRef()).toBe('refs/remotes/origin/feature');
  });
  it('getRemoteName() returns the name of a remote', () => {
    expect(lib_models_branch.default.createRemoteTracking('origin/master', 'origin', 'refs/heads/master').getRemoteName()).toBe('origin');
    expect(lib_models_branch.default.createRemoteTracking('origin/master', undefined, 'refs/heads/master').getRemoteName()).toBe('');
  });
  it('returns the name of the remote ref via getRemoteRef()', () => {
    expect(lib_models_branch.default.createRemoteTracking('origin/master', 'origin', 'refs/heads/master').getRemoteRef()).toBe('refs/heads/master');
    expect(lib_models_branch.default.createRemoteTracking('origin/master', 'origin', undefined).getRemoteRef()).toBe('');
  });
});
