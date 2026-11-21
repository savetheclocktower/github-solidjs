'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_controllers_commitController = require('../controllers/commit-controller.js');
var lib_controllers_gitTabHeaderController = require('../controllers/git-tab-header-controller.js');
var lib_controllers_recentCommitsController = require('../controllers/recent-commits-controller.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_helpers = require('../../helpers.js');
var lib_views_gitIdentityView = require('./git-identity-view.js');
var lib_views_stagingView = require('../../staging-view.js');
require('../../_commonjsHelpers.js');
require('../../package-config.js');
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
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../../event-kit.js');
require('../../console.js');
require('./commit-view.js');
require('../../index6.js');
require('../atom/atom-text-editor.js');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../models/author.js');
require('../atom/commands.js');
require('../atom/tooltip.js');
require('./observe-model.js');
require('../models/model-observer.js');
require('./git-tab-header-view.js');
require('../atom/octicon.js');
require('../items/commit-detail-item.js');
require('./recent-commits-view.js');
require('../../moment.js');
require('../../index5.js');
require('./time-ago.js');
require('@electron/remote');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('./file-patch-list-item-view.js');
require('./merge-conflict-list-item-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>git identity view`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p>too large`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class="github-Git too-many-changes"><div class="github-Git-LargeIcon icon icon-diff"></div><h1>Too many changes</h1><div class=initialize-repo-description>The repository at <strong></strong> has too many changed files to displayin <!>. Ensure that you have set up an appropriate <code>.gitignore</code> file.`),
  _tmpl$4 = /*#__PURE__*/web.template(`<p>in home directory`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class="github-Git unsupported-directory"><div class="github-Git-LargeIcon icon icon-alert"></div><h1>Unsupported directory</h1><div class=initialize-repo-description> does not support managing Git repositories in your home or root directories.`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div class="github-Git no-repository"><div class="github-Git-LargeIcon icon icon-repo"></div><h1>Create Repository</h1><div class=initialize-repo-description></div><button class="btn btn-primary">`),
  _tmpl$7 = /*#__PURE__*/web.template(`<div tabindex=-1>`),
  _tmpl$8 = /*#__PURE__*/web.template(`<span>Initialize <strong></strong> with a Git repository`),
  _tmpl$9 = /*#__PURE__*/web.template(`<span>Initialize a new project directory with a Git repository`);
function GitTabView(rawProps) {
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
      lib_helpers.assignRef(props.refRoot, refRoot);
      subs.add(props.commands.add(refRoot, {
        'tool-panel:unfocus': handleBlur,
        'core:focus-next': moveFocus('forward'),
        'core:focus-previous': moveFocus('backward')
      }));
    }
  });
  solid.onCleanup(() => subs.dispose());
  const initializeRepo = event => {
    event?.preventDefault();
    let workdir = repo().isAbsent() ? undefined : repo().getWorkingDirectoryPath() ?? undefined;
    return props.openInitializeDialog(workdir);
  };
  const handleBlur = () => {
    props.workspace.getCenter().activate();
  };
  const isEmpty = () => {
    if (props.repository.isTooLarge()) return true;
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return true;
    if (props.repository.hasDirectory() && !lib_helpers.isValidWorkdir(workdir)) {
      return true;
    }
    if (props.repository.showGitTabInit()) {
      return true;
    }
    return false;
  };
  const isLoading = () => {
    return props.isLoading || props.repository.showGitTabLoading();
  };
  let classNames = () => index.classnames('github-Git', {
    'is-empty': isEmpty(),
    'is-loading': !isEmpty() && isLoading()
  });
  let repo = () => props.repository;
  const hasValidWorkdir = () => {
    let workdir = repo().getWorkingDirectoryPath();
    if (!workdir) return false;
    return lib_helpers.isValidWorkdir(workdir);
  };
  const normalView = () => {
    return [solid.createComponent(lib_views_stagingView.StagingView, {
      ref(r$) {
        var _ref$ = props.refStagingView;
        typeof _ref$ === "function" ? _ref$(r$) : props.refStagingView = r$;
      },
      get commands() {
        return props.commands;
      },
      get notifications() {
        return props.notifications;
      },
      get workspace() {
        return props.workspace;
      },
      get stagedChanges() {
        return props.stagedChanges;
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
      get tooltips() {
        return props.tooltips;
      },
      get config() {
        return props.config;
      },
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
      get workspace() {
        return props.workspace;
      },
      get commands() {
        return props.commands;
      },
      get notifications() {
        return props.notifications;
      },
      get grammars() {
        return props.grammars;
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
      get userStore() {
        return props.userStore;
      },
      get selectedCoAuthors() {
        return props.selectedCoAuthors;
      },
      get updateSelectedCoAuthors() {
        return props.updateSelectedCoAuthors;
      }
    }), solid.createComponent(lib_controllers_recentCommitsController, {
      get commands() {
        return props.commands;
      },
      get commits() {
        return props.recentCommits;
      },
      get isLoading() {
        return props.isLoading;
      },
      get undoLastCommit() {
        return props.undoLastCommit;
      },
      get workspace() {
        return props.workspace;
      },
      get repository() {
        return props.repository;
      }
    })];
  };
  return (() => {
    var _el$ = _tmpl$7();
    _el$.$$focusin = event => focusGroup?.noteFocus(event.target);
    var _ref$2 = refRoot;
    typeof _ref$2 === "function" ? web.use(_ref$2, _el$) : refRoot = _el$;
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
            return [_tmpl$(), solid.createComponent(lib_views_gitIdentityView, {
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
            })];
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return repo().isTooLarge();
          },
          get children() {
            return [_tmpl$2(), (() => {
              var _el$4 = _tmpl$3(),
                _el$5 = _el$4.firstChild,
                _el$6 = _el$5.nextSibling,
                _el$7 = _el$6.nextSibling,
                _el$8 = _el$7.firstChild,
                _el$9 = _el$8.nextSibling,
                _el$0 = _el$9.nextSibling,
                _el$12 = _el$0.nextSibling;
                _el$12.nextSibling;
              web.insert(_el$9, () => props.workingDirectoryPath);
              web.insert(_el$7, () => atom.branding.name, _el$12);
              return _el$4;
            })()];
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return web.memo(() => !!repo().hasDirectory())() && !hasValidWorkdir();
          },
          get children() {
            return [_tmpl$4(), (() => {
              var _el$14 = _tmpl$5(),
                _el$15 = _el$14.firstChild,
                _el$16 = _el$15.nextSibling,
                _el$17 = _el$16.nextSibling,
                _el$18 = _el$17.firstChild;
              web.insert(_el$17, () => atom.branding.name, _el$18);
              return _el$14;
            })()];
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return repo().showGitTabInit();
          },
          get children() {
            var _el$19 = _tmpl$6(),
              _el$20 = _el$19.firstChild,
              _el$21 = _el$20.nextSibling,
              _el$22 = _el$21.nextSibling,
              _el$23 = _el$22.nextSibling;
            web.insert(_el$22, (() => {
              var _c$ = web.memo(() => !!repo().hasDirectory());
              return () => _c$() ? (() => {
                var _el$24 = _tmpl$8(),
                  _el$25 = _el$24.firstChild,
                  _el$26 = _el$25.nextSibling;
                web.insert(_el$26, () => props.workingDirectoryPath);
                return _el$24;
              })() : _tmpl$9();
            })());
            _el$23.$$click = initializeRepo;
            web.insert(_el$23, () => repo().showGitTabInitInProgress() ? 'Creating repository...' : 'Create repository');
            solid.createRenderEffect(() => _el$23.disabled = repo().showGitTabInitInProgress());
            return _el$19;
          }
        })];
      }
    }), null);
    solid.createRenderEffect(() => web.className(_el$, classNames()));
    return _el$;
  })();
}
web.delegateEvents(["focusin", "click"]);

module.exports = GitTabView;
