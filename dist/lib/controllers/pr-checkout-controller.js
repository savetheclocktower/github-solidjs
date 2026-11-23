'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_models_enableableOperation = require('../models/enableable-operation.js');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy.js');
var lib_graphql_index = require('../graphql/index.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('../package-config.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../utils/console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../../graphql.web.js');

const PR_CHECKOUT_CONTROLLER_REPOSITORY = lib_graphql_index.graphql(`
  fragment prCheckoutController_repository on Repository {
    name
    owner {
      login
    }
  }
`);
const PR_CHECKOUT_CONTROLLER_PULL_REQUEST = lib_graphql_index.graphql(`
  fragment prCheckoutController_pullRequest on PullRequest {
    number
    headRefName
    headRepository {
      name
      url
      sshUrl
      owner {
        login
      }
    }
  }
`);
class CheckoutState {
  constructor(name) {
    this.name = name;
  }
  when(cases) {
    return cases[this.name] || cases.default;
  }
}
const CHECKOUT_STATES = {
  HIDDEN: new CheckoutState('hidden'),
  DISABLED: new CheckoutState('disabled'),
  BUSY: new CheckoutState('busy'),
  CURRENT: new CheckoutState('current')
};
function PullRequestCheckoutController(props) {
  const repo = () => lib_graphql_index.readFragment(PR_CHECKOUT_CONTROLLER_REPOSITORY, props.repository);
  const pullRequest = () => lib_graphql_index.readFragment(PR_CHECKOUT_CONTROLLER_PULL_REQUEST, props.pullRequest);
  const [checkoutInProgress, setCheckoutInProgress] = solid.createSignal(false);
  let checkoutOp = new lib_models_enableableOperation(() => {
    return checkout().catch(e => {
      if (!lib_compositeGitStrategy.GitError.is(e)) throw e;
    });
  });
  checkoutOp.toggleState(setCheckoutInProgress);
  const nextCheckoutOp = () => {
    if (props.isAbsent) {
      return checkoutOp.disable(CHECKOUT_STATES.HIDDEN, 'No repository found');
    }
    if (props.isLoading) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Loading');
    }
    if (props.isPresent) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'No repository found');
    }
    if (props.isMerging) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Merge in progress');
    }
    if (props.isRebasing) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Rebase in progress');
    }
    if (checkoutInProgress()) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Checking out…');
    }
    // Determine if `pullRequest.headRepository` is null; this can happen if a
    // repository has been deleted.
    if (!pullRequest().headRepository) {
      return checkoutOp.disable(CHECKOUT_STATES.DISABLED, 'Pull request head repository does not exist');
    }
    // Determine if we already have this PR checked out.
    const headPush = props.branches.getHeadBranch().getPush();
    const headRemote = props.remotes.withName(headPush.getRemoteName());
    // (detect checkout from pull/### refspec)
    const fromPullRefspec = headRemote.getOwner() === repo()?.owner.login && headRemote.getRepo() === repo()?.name && headPush.getShortRemoteRef() === `pull/${pullRequest().number}/head`;
    // (detect checkout from head repository)
    const fromHeadRepo = headRemote.getOwner() === pullRequest().headRepository.owner.login && headRemote.getRepo() === pullRequest().headRepository.name && headPush.getShortRemoteRef() === pullRequest().headRefName;
    if (fromPullRefspec || fromHeadRepo) {
      return checkoutOp.disable(CHECKOUT_STATES.CURRENT, 'Current');
    }
    return checkoutOp.enable();
  };
  const checkout = async () => {
    const headRepository = pullRequest().headRepository;
    if (!headRepository) return;
    const fullHeadRef = `refs/heads/${pullRequest().headRefName}`;
    let sourceRemoteName, localRefName;
    // Discover or create a remote pointing to the repo containing the pull
    // request's head ref. If the local repository already has the head
    // repository specified as a remote, that remote will be used, so that any
    // related configuration is picked up for the fetch. Otherwise, the head
    // repository fetch URL is used directly.
    const headRemotes = props.remotes.matchingGitHubRepository(headRepository.owner.login, headRepository.name);
    if (headRemotes.length > 0) {
      sourceRemoteName = headRemotes[0].getName();
    } else {
      const urls = {
        https: headRepository.url + '.git',
        ssh: headRepository.sshUrl
      };
      let url = urls[props.remotes.mostUsedProtocol(['https', 'ssh'])];
      // This will throw if a remote with this name already exists (and points
      // somewhere else, or we would have found it above). ¯\_(ツ)_/¯
      const remote = await props.localRepository.addRemote(headRepository.owner.login, url ?? '');
      sourceRemoteName = remote.getName();
    }
    // Identify an existing local ref that already corresponds to the pull
    // request, if one exists. Otherwise, generate a new local ref name.
    const pullTargets = props.branches.getPullTargets(sourceRemoteName, fullHeadRef);
    if (pullTargets.length > 0) {
      localRefName = pullTargets[0].getName();
      // Check out the existing local ref.
      await props.localRepository.checkout(localRefName);
      await props.localRepository.pull(fullHeadRef, {
        remoteName: sourceRemoteName,
        ffOnly: true
      });
      return;
    }
    await props.localRepository.fetch(fullHeadRef, {
      remoteName: sourceRemoteName
    });
    // Check out the local ref and set it up to track the head ref.
    await props.localRepository.checkout(`pr-${pullRequest().number}/${headRepository.owner.login}/${pullRequest().headRefName}`, {
      createNew: true,
      track: true,
      startPoint: `refs/remotes/${sourceRemoteName}/${pullRequest().headRefName}`
    });
  };
  return web.memo(() => props.children(nextCheckoutOp()));
}

exports.CHECKOUT_STATES = CHECKOUT_STATES;
exports.PR_CHECKOUT_CONTROLLER_PULL_REQUEST = PR_CHECKOUT_CONTROLLER_PULL_REQUEST;
exports.PR_CHECKOUT_CONTROLLER_REPOSITORY = PR_CHECKOUT_CONTROLLER_REPOSITORY;
exports.default = PullRequestCheckoutController;
