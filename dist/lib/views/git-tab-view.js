'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_controllers_commitController = require('../controllers/commit-controller.js');
var lib_controllers_gitTabHeaderController = require('../controllers/git-tab-header-controller.js');
var lib_controllers_recentCommitsController = require('../controllers/recent-commits-controller.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_helpers = require('../../helpers.js');
var lib_views_gitIdentityView = require('./git-identity-view.js');
var lib_views_stagingView = require('./staging-view.js');
require('../../_commonjsHelpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../hooks/use-is-active-pane-item.js');
require('../items/commit-preview-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../console.js');
require('./commit-view.js');
require('../atom/atom-text-editor.js');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../models/author.js');
require('../atom/commands.js');
require('../atom/tooltip.js');
require('../atom/ui/select.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('./co-author-form.js');
require('./git-tab-header-view.js');
require('../atom/octicon.js');
require('../items/commit-detail-item.js');
require('./recent-commits-view.js');
require('../../moment.js');
require('../emoji.js');
require('./time-ago.js');
require('@electron/remote');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../items/git-tab-item-context.js');
require('./file-patch-list-item-view.js');
require('./merge-conflict-list-item-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-Git too-many-changes"><div class="github-Git-LargeIcon icon icon-diff"></div><h1>Too many changes</h1><div class=initialize-repo-description>The repository at <strong></strong> has too many changed files to display in <!>. Ensure that you have set up an appropriate <code>.gitignore</code> file.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class="github-Git unsupported-directory"><div class="github-Git-LargeIcon icon icon-alert"></div><h1>Unsupported directory</h1><div class=initialize-repo-description> does not support managing Git repositories in your home or root directories.`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class="github-Git unsafe-repository"><div class="github-Git-LargeIcon icon icon-shield"></div><h1>Untrusted Repository</h1><div class=initialize-repo-description>The repository at <strong></strong> </div><button class="btn btn-primary">Trust repository…`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class="github-Git no-repository"><div class="github-Git-LargeIcon icon icon-repo"></div><h1>Create Repository</h1><div class=initialize-repo-description></div><button class="btn btn-primary">`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div tabindex=-1>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<span>Initialize <strong></strong> with a Git repository`),
  _tmpl$7 = /*#__PURE__*/web.template(`<span>Initialize a new project directory with a Git repository`);
function GitTabView(rawProps) {
  const {
    commands,
    notifications,
    workspace
  } = lib_atomEnvironment.useAtom();
  const subs = new atom$1.CompositeDisposable();
  const props = solid.mergeProps({
    stagedChanges: [],
    unstagedChanges: [],
    mergeConflicts: [],
    hasUndoHistory: false,
    isMerging: false,
    selectedCoAuthors: []
  }, rawProps);
  let refRoot;
  // FOCUS MANAGEMENT
  // ================
  //
  // Each child registers its own focus stops; the group decides where focus
  // goes based on document order. See `lib/focusable-group.ts`.
  const focusGroup = solid.useContext(lib_focusableGroup.FocusableGroupContext);
  const moveFocus = direction => event => {
    // If focus isn't on one of our stops (e.g., the hard-wrap toggle), do
    // nothing and let the command propagate, as the original package did.
    if (!focusGroup?.owns(document.activeElement)) return;
    // Decide synchronously; command dispatch is over once we `await`.
    event.stopPropagation();
    void focusGroup.move(direction);
  };
  solid.onMount(() => {
    if (refRoot) {
      subs.add(commands.add(refRoot, {
        'tool-panel:unfocus': handleBlur,
        'core:focus-next': moveFocus('forward'),
        'core:focus-previous': moveFocus('backward')
      }));
    }
  });
  solid.onCleanup(() => subs.dispose());
  const initializeRepo = event => {
    event?.preventDefault();
    const workdir = repo().isAbsent() ? undefined : repo().getWorkingDirectoryPath() ?? undefined;
    return props.openInitializeDialog(workdir);
  };
  const handleBlur = () => {
    workspace.getCenter().activate();
  };
  const isEmpty = () => {
    if (props.repository.isTooLarge()) return true;
    const workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return true;
    if (props.repository.hasDirectory() && !lib_helpers.isValidWorkdir(workdir)) {
      return true;
    }
    if (props.repository.showGitTabInit() || props.repository.isUnsafe()) {
      return true;
    }
    return false;
  };
  const isLoading = () => {
    return props.isLoading || props.repository.showGitTabLoading();
  };
  const classNames = () => index.cx('github-Git', {
    'is-empty': isEmpty(),
    'is-loading': !isEmpty() && isLoading()
  });
  const repo = () => props.repository;
  const hasValidWorkdir = () => {
    const workdir = repo().getWorkingDirectoryPath();
    if (!workdir) return false;
    return lib_helpers.isValidWorkdir(workdir);
  };
  const normalView = () => {
    return [solid.createComponent(lib_views_stagingView.default, {
      get stagedChanges() {
        return props.stagedChanges;
      },
      get stagingOperationInProgress() {
        return props.stagingOperationInProgress;
      },
      get unstagedChanges() {
        return props.unstagedChanges;
      },
      get mergeConflicts() {
        return props.mergeConflicts;
      },
      get workingDirectoryPath() {
        return props.workingDirectoryPath;
      },
      get resolutionProgress() {
        return props.resolutionProgress;
      },
      get openFiles() {
        return props.openFiles;
      },
      get discardWorkDirChangesForPaths() {
        return props.discardWorkDirChangesForPaths;
      },
      get attemptFileStageOperation() {
        return props.attemptFileStageOperation;
      },
      get attemptStageAllOperation() {
        return props.attemptStageAllOperation;
      },
      get undoLastDiscard() {
        return props.undoLastDiscard;
      },
      get resolveAsOurs() {
        return props.resolveAsOurs;
      },
      get resolveAsTheirs() {
        return props.resolveAsTheirs;
      },
      get hasUndoHistory() {
        return props.hasUndoHistory;
      }
    }), solid.createComponent(lib_controllers_commitController.default, {
      get stagedChangesExist() {
        return (props.stagedChanges ?? []).length > 0;
      },
      get mergeConflictsExist() {
        return (props.mergeConflicts ?? []).length > 0;
      },
      get prepareToCommit() {
        return props.prepareToCommit;
      },
      get commit() {
        return props.commit;
      },
      get abortMerge() {
        return props.abortMerge;
      },
      get currentBranch() {
        return props.currentBranch;
      },
      get isMerging() {
        return props.isMerging;
      },
      get lastCommit() {
        return props.lastCommit;
      },
      get repository() {
        return props.repository;
      },
      get mentionableUsers() {
        return props.mentionableUsers;
      },
      get selectedCoAuthors() {
        return props.selectedCoAuthors;
      },
      get updateSelectedCoAuthors() {
        return props.updateSelectedCoAuthors;
      }
    }), solid.createComponent(lib_controllers_recentCommitsController, {
      get commits() {
        return props.recentCommits;
      },
      get isLoading() {
        return props.isLoading;
      },
      get undoLastCommit() {
        return props.undoLastCommit;
      },
      get repository() {
        return props.repository;
      }
    })];
  };
  return (() => {
    var _el$ = _tmpl$5();
    _el$.addEventListener("focusin", event => focusGroup?.noteFocus(event.target));
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.insert(_el$, solid.createComponent(lib_controllers_gitTabHeaderController, {
      get getCommitter() {
        return repo().getCommitter.bind(props.repository);
      },
      get currentWorkDir() {
        return props.workingDirectoryPath;
      },
      get getCurrentWorkDirs() {
        return props.getCurrentWorkDirs;
      },
      get contextLocked() {
        return props.contextLocked;
      },
      get changeWorkingDirectory() {
        return props.changeWorkingDirectory;
      },
      get setContextLock() {
        return props.setContextLock;
      },
      get onDidClickAvatar() {
        return props.toggleIdentityEditor;
      },
      get onDidChangeWorkDirs() {
        return props.onDidChangeWorkDirs;
      },
      get onDidUpdateRepo() {
        return props.repository.onDidUpdate.bind(props.repository);
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.Switch, {
      get fallback() {
        return normalView();
      },
      get children() {
        return [solid.createComponent(solid.Match, {
          get when() {
            return props.editingIdentity;
          },
          get children() {
            return solid.createComponent(lib_views_gitIdentityView, {
              get usernameBuffer() {
                return props.usernameBuffer;
              },
              get emailBuffer() {
                return props.emailBuffer;
              },
              get canWriteLocal() {
                return props.repository.isPresent();
              },
              get setLocal() {
                return props.setLocalIdentity;
              },
              get setGlobal() {
                return props.setGlobalIdentity;
              },
              get close() {
                return props.closeIdentityEditor;
              }
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return repo().isTooLarge();
          },
          get children() {
            var _el$2 = _tmpl$(),
              _el$3 = _el$2.firstChild,
              _el$4 = _el$3.nextSibling,
              _el$5 = _el$4.nextSibling,
              _el$6 = _el$5.firstChild,
              _el$7 = _el$6.nextSibling,
              _el$8 = _el$7.nextSibling,
              _el$1 = _el$8.nextSibling;
              _el$1.nextSibling;
            web.insert(_el$7, () => props.workingDirectoryPath);
            web.insert(_el$5, () => atom.branding.name, _el$1);
            return _el$2;
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return web.memo(() => !!repo().hasDirectory())() && !hasValidWorkdir();
          },
          get children() {
            var _el$10 = _tmpl$2(),
              _el$11 = _el$10.firstChild,
              _el$12 = _el$11.nextSibling,
              _el$13 = _el$12.nextSibling,
              _el$14 = _el$13.firstChild;
            web.insert(_el$13, () => atom.branding.name, _el$14);
            return _el$10;
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return repo().isUnsafe();
          },
          get children() {
            var _el$15 = _tmpl$3(),
              _el$16 = _el$15.firstChild,
              _el$17 = _el$16.nextSibling,
              _el$18 = _el$17.nextSibling,
              _el$19 = _el$18.firstChild,
              _el$20 = _el$19.nextSibling;
              _el$20.nextSibling;
              var _el$22 = _el$18.nextSibling;
            web.insert(_el$20, () => repo().getUnsafePath());
            web.insert(_el$18, () => repo().getUnsafeRisk()?.summary, null);
            _el$22.addEventListener("click", () => props.trustRepository());
            return _el$15;
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return repo().showGitTabInit();
          },
          get children() {
            var _el$23 = _tmpl$4(),
              _el$24 = _el$23.firstChild,
              _el$25 = _el$24.nextSibling,
              _el$26 = _el$25.nextSibling,
              _el$27 = _el$26.nextSibling;
            web.insert(_el$26, (() => {
              var _c$ = web.memo(() => !!repo().hasDirectory());
              return () => _c$() ? (() => {
                var _el$28 = _tmpl$6(),
                  _el$29 = _el$28.firstChild,
                  _el$30 = _el$29.nextSibling;
                web.insert(_el$30, () => props.workingDirectoryPath);
                return _el$28;
              })() : _tmpl$7();
            })());
            _el$27.addEventListener("click", initializeRepo);
            web.insert(_el$27, () => repo().showGitTabInitInProgress() ? 'Creating repository...' : 'Create repository');
            solid.createRenderEffect(() => _el$27.disabled = repo().showGitTabInitInProgress());
            return _el$23;
          }
        })];
      }
    }), null);
    solid.createRenderEffect(() => web.className(_el$, classNames()));
    return _el$;
  })();
}

module.exports = GitTabView;
