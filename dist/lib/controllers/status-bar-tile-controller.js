'use strict';

var atom = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_views_branchView = require('../views/branch-view.js');
var lib_views_changedFilesCountView = require('../views/changed-files-count-view.js');
var lib_views_pushPullView = require('../views/push-pull-view.js');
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
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

async function getChangedFilesCount(repository) {
  let statuses = await repository.getStatusesForChangedFiles();
  const {
    stagedFiles,
    unstagedFiles,
    mergeConflictFiles
  } = statuses;
  const changedFiles = new Set();
  for (const filePath in unstagedFiles) {
    changedFiles.add(filePath);
  }
  for (const filePath in stagedFiles) {
    changedFiles.add(filePath);
  }
  for (const filePath in mergeConflictFiles) {
    changedFiles.add(filePath);
  }
  return changedFiles.size;
}
async function mergeConflictsPresent(repository) {
  let statuses = await repository.getStatusesForChangedFiles();
  if (!statuses) return false;
  return Object.keys(statuses.mergeConflictFiles).length > 0;
}
async function originExists(repository) {
  return repository.getRemotes().then(remotes => remotes.withName('origin').isPresent());
}
function StatusBarTileController(rawProps) {
  const props = solid.mergeProps({
    toggleGitTab: lib_gitPromptServer.EMPTY_FUNCTION,
    toggleGithubTab: lib_gitPromptServer.EMPTY_FUNCTION
  }, rawProps);
  const [repoLoaded, setRepoLoaded] = solid.createSignal(false);
  const subs = new atom.CompositeDisposable();
  solid.onCleanup(() => subs?.dispose());
  subs.add(props.repository.onDidChangeState(() => {
    if (props.repository.isPresent()) {
      setRepoLoaded(true);
    }
  }));
  const fetchData = async repository => {
    let currentBranch = await repository.getCurrentBranch();
    return index.pProps({
      repository,
      currentBranch,
      branches: repository.getBranches(),
      statusesForChangedFiles: repository.getStatusesForChangedFiles(),
      currentRemote: repository.getRemoteForBranch(currentBranch.getName()),
      aheadCount: repository.getAheadCount(currentBranch.getName()),
      behindCount: repository.getBehindCount(currentBranch.getName()),
      changedFilesCount: getChangedFilesCount(repository),
      originExists: originExists(repository),
      mergeConflictsPresent: mergeConflictsPresent(repository)
    });
  };
  const pushRepoHandler = repoData => {
    return ({
      force,
      setUpstream
    } = {}) => {
      return props.repository.push(repoData.currentBranch.getName(), {
        force,
        setUpstream,
        refSpec: repoData.currentBranch.getRefSpec('PUSH')
      });
    };
  };
  const pullRepoHandler = repoData => {
    return () => {
      return props.repository.pull(repoData.currentBranch.getName(), {
        refSpec: repoData.currentBranch.getRefSpec('PULL')
      });
    };
  };
  const fetchRepoHandler = repoData => {
    return () => {
      let upstream = repoData.currentBranch.getUpstream();
      return props.repository.fetch(upstream.getRemoteRef(), {
        remoteName: upstream.getRemoteName()
      });
    };
  };
  const [_branchView, setBranchView] = solid.createSignal();
  const [data] = solid.createResource(repoLoaded, () => fetchData(props.repository));
  // const checkout = (
  //   branchName: string,
  //   options: {
  //     createNew?: boolean;
  //     startPoint?: string;
  //     track?: boolean;
  //   } = {}
  // ) => {
  //   return props.repository.checkout(branchName, options);
  // };
  const os = solid.createMemo(() => {
    const operationStates = props.repository.getOperationStates();
    return {
      pushInProgress: operationStates.isPushInProgress(),
      pullInProgress: operationStates.isPullInProgress(),
      fetchInProgress: operationStates.isFetchInProgress()
    };
  });
  return solid.createComponent(solid.Show, {
    get when() {
      return data();
    },
    get children() {
      return [solid.createComponent(solid.Show, {
        get when() {
          return props.repository.showStatusBarTiles();
        },
        get children() {
          return [solid.createComponent(lib_atom_commands.default, {
            get registry() {
              return props.commands;
            },
            target: "atom-workspace",
            get children() {
              return [solid.createComponent(lib_atom_commands.Command, {
                command: "github-solidjs:fetch",
                get callback() {
                  return fetchRepoHandler(data());
                }
              }), solid.createComponent(lib_atom_commands.Command, {
                command: "github-solidjs:pull",
                get callback() {
                  return pullRepoHandler(data());
                }
              }), solid.createComponent(lib_atom_commands.Command, {
                command: "github-solidjs:push",
                callback: () => pushRepoHandler(data())({
                  force: false,
                  setUpstream: !data().currentRemote?.isPresent()
                })
              }), solid.createComponent(lib_atom_commands.Command, {
                command: "github-solidjs:force-push",
                callback: () => pushRepoHandler(data())({
                  force: true,
                  setUpstream: !data().currentRemote?.isPresent()
                })
              })];
            }
          }), solid.createComponent(lib_views_branchView, {
            refRoot: setBranchView,
            get currentBranch() {
              return data().currentBranch;
            }
          }), solid.createComponent(lib_views_pushPullView, {
            get isSyncing() {
              return os().fetchInProgress || os().pullInProgress || os().pushInProgress;
            },
            get isFetching() {
              return os().fetchInProgress;
            },
            get isPulling() {
              return os().pullInProgress;
            },
            get isPushing() {
              return os().pushInProgress;
            },
            get push() {
              return pushRepoHandler(data());
            },
            get pull() {
              return pullRepoHandler(data());
            },
            get fetch() {
              return fetchRepoHandler(data());
            },
            get tooltips() {
              return props.tooltips;
            },
            get currentBranch() {
              return data().currentBranch;
            },
            get currentRemote() {
              return data().currentRemote;
            },
            get behindCount() {
              return data().behindCount;
            },
            get aheadCount() {
              return data().aheadCount;
            },
            get originExists() {
              return data().originExists;
            }
          })];
        }
      }), solid.createComponent(lib_views_changedFilesCountView, {
        get didClick() {
          return props.toggleGitTab;
        },
        get changedFilesCount() {
          return data().changedFilesCount ?? 0;
        },
        get mergeConflictsPresent() {
          return data().mergeConflictsPresent ?? false;
        }
      })];
    }
  });
}

module.exports = StatusBarTileController;
