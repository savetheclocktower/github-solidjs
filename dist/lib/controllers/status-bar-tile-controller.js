'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_packageConfig = require('../package-config.js');
var lib_views_branchMenuView = require('../views/branch-menu-view.js');
var lib_views_branchView = require('../views/branch-view.js');
var lib_views_changedFilesCountView = require('../views/changed-files-count-view.js');
var lib_views_githubTileView = require('../views/github-tile-view.js');
var lib_views_pushPullView = require('../views/push-pull-view.js');
require('../atom-environment.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../models/author.js');
require('../../index2.js');
require('../atom/atom-text-editor.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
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
require('../views/git-timings-view.js');
require('../atom/octicon.js');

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
    toggleGitTab: lib_helpers.EMPTY_FUNCTION,
    toggleGithubTab: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  let currentRepository = () => props.repository;
  const repoLoaded = lib_hooks_useModelValue.useModelValue(currentRepository, repo => repo.isPresent(), (repo, cb) => repo.onDidChangeState(cb));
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
  const checkout = (branchName, options = {}) => {
    return props.repository.checkout(branchName, options);
  };
  const [branchView, setBranchView] = solid.createSignal();
  const [data] = lib_hooks_useModelValue.useModelResource(() => repoLoaded() ? props.repository : null, fetchData);
  // Operation state changes emit the repository's `did-update`.
  const os = lib_hooks_useModelValue.useModelValue(currentRepository, repo => {
    let states = repo.getOperationStates();
    return {
      pushInProgress: states.isPushInProgress(),
      pullInProgress: states.isPullInProgress(),
      fetchInProgress: states.isFetchInProgress()
    };
  }, (repo, onChange) => repo.onDidUpdate(onChange));
  return [solid.createComponent(solid.Show, {
    get when() {
      return web.memo(() => !!repoLoaded())() && data();
    },
    get children() {
      return solid.createComponent(solid.Show, {
        get when() {
          return props.repository.showStatusBarTiles();
        },
        get children() {
          return [solid.createComponent(lib_atom_commands.default, {
            target: "atom-workspace",
            get children() {
              return [solid.createComponent(lib_atom_commands.Command, {
                get command() {
                  return lib_packageConfig.commandName('fetch');
                },
                get callback() {
                  return fetchRepoHandler(data());
                }
              }), solid.createComponent(lib_atom_commands.Command, {
                get command() {
                  return lib_packageConfig.commandName('pull');
                },
                get callback() {
                  return pullRepoHandler(data());
                }
              }), solid.createComponent(lib_atom_commands.Command, {
                get command() {
                  return lib_packageConfig.commandName('push');
                },
                callback: () => pushRepoHandler(data())({
                  force: false,
                  setUpstream: !data().currentRemote?.isPresent()
                })
              }), solid.createComponent(lib_atom_commands.Command, {
                get command() {
                  return lib_packageConfig.commandName('force-push');
                },
                callback: () => pushRepoHandler(data())({
                  force: true,
                  setUpstream: !data().currentRemote?.isPresent()
                })
              })];
            }
          }), solid.createComponent(lib_views_branchView, {
            ref: setBranchView,
            get currentBranch() {
              return data().currentBranch;
            }
          }), solid.createComponent(lib_atom_tooltip, {
            get target() {
              return branchView();
            },
            trigger: "click",
            "class": "github-StatusBarTileController-tooltipMenu",
            get children() {
              return solid.createComponent(lib_views_branchMenuView, {
                checkout: checkout,
                get branches() {
                  return data().branches;
                },
                get currentBranch() {
                  return data().currentBranch;
                }
              });
            }
          }), solid.createComponent(lib_views_pushPullView, {
            get isSyncing() {
              return !!(os()?.fetchInProgress || os()?.pullInProgress || os()?.pushInProgress);
            },
            get isFetching() {
              return os()?.fetchInProgress;
            },
            get isPulling() {
              return os()?.pullInProgress;
            },
            get isPushing() {
              return os()?.pushInProgress;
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
      });
    }
  }), solid.createComponent(lib_views_githubTileView, {
    get didClick() {
      return props.toggleGithubTab;
    }
  }), solid.createComponent(lib_views_changedFilesCountView, {
    get didClick() {
      return props.toggleGitTab;
    },
    get changedFilesCount() {
      return data()?.changedFilesCount ?? 0;
    },
    get mergeConflictsPresent() {
      return data()?.mergeConflictsPresent ?? false;
    }
  })];
}

module.exports = StatusBarTileController;
