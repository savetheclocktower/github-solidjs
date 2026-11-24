'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_containers_githubTabHeaderContainer = require('../containers/github-tab-header-container.js');
var lib_containers_remoteContainer = require('../containers/remote-container.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_utils_console = require('../../console.js');
var lib_views_githubBlankNolocal = require('./github-blank-nolocal.js');
var lib_views_githubBlankUninitialized = require('./github-blank-uninitialized.js');
var lib_views_githubLoginView = require('./github-login-view.js');
var lib_views_loadingView = require('./loading-view.js');
require('../../index3.js');
require('../models/author.js');
require('../controllers/github-tab-header-controller.js');
require('atom');
require('../../helpers.js');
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
require('./github-tab-header-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('./query-error-view.js');
require('../atom-environment.js');
require('./error-view.js');
require('child_process');
require('../queries/keys.js');
require('../controllers/remote-controller.js');
require('electron');
require('../controllers/issueish-searches-controller.js');
require('../models/search.js');
require('../containers/current-pull-request-container.js');
require('../controllers/issueish-list-controller.js');
require('@electron/remote');
require('../models/issueish.js');
require('../../moment.js');
require('../models/build-status.js');
require('../accumulators/check-suites-accumulator.js');
require('./check-run-view.js');
require('./github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('./issueish-link.js');
require('../items/issueish-detail-item.js');
require('./check-suite-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/check-runs-accumulator.js');
require('./issueish-list-view.js');
require('./accordion.js');
require('./query-error-tile.js');
require('./status-donut-chart.js');
require('./donut-chart.js');
require('./time-ago.js');
require('./create-pull-request-tile.js');
require('../containers/issueish-search-container.js');
require('../items/reviews-item.js');

var _tmpl$$2 = /*#__PURE__*/web.template(`<div class="github-Local-NoRemotes github-Blank"><div class="github-Blank-LargeIcon icon icon-mark-github"></div><p class=github-Blank-context>This repository has no remotes on GitHub.</p><p class="github-Blank-option github-Blank-option--explained"><button class="github-Blank-actionBtn btn icon icon-globe">Publish on GitHub...</button></p><p class=github-Blank-explanation>Create a new GitHub repository and configure this git repository to push there.`);
/** The GitHub tab's view for a git repository with no GitHub remote. */
function GitHubBlankNoRemote(props) {
  return (() => {
    var _el$ = _tmpl$$2(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.firstChild;
    _el$5.$$click = event => props.openBoundPublishDialog(event);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

var _tmpl$$1 = /*#__PURE__*/web.template(`<div class=github-RemoteSelector><div class="github-GitHub-LargeIcon icon icon-mirror"></div><h1>Select a Remote</h1><div class=initialize-repo-description><span>This repository has multiple remotes hosted at GitHub.com. Select a remote to see pull requests associated with the <strong></strong> branch:</span></div><ul>`),
  _tmpl$2$1 = /*#__PURE__*/web.template(`<li><button class="btn btn-primary"> (<!>/<!>)`);
/**
 * The GitHub tab's view for a repository with several GitHub remotes and none
 * chosen yet. Choosing one records it in `atomGithub.currentRemote`.
 */
function RemoteSelectorView(props) {
  return (() => {
    var _el$ = _tmpl$$1(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.firstChild,
      _el$6 = _el$5.firstChild,
      _el$8 = _el$6.nextSibling,
      _el$9 = _el$4.nextSibling;
    web.insert(_el$8, () => props.currentBranch.getName());
    web.insert(_el$9, solid.createComponent(solid.For, {
      get each() {
        return Array.from(props.remotes);
      },
      children: remote => (() => {
        var _el$0 = _tmpl$2$1(),
          _el$1 = _el$0.firstChild,
          _el$10 = _el$1.firstChild,
          _el$13 = _el$10.nextSibling,
          _el$11 = _el$13.nextSibling,
          _el$14 = _el$11.nextSibling;
          _el$14.nextSibling;
        _el$1.$$click = event => props.selectRemote(event, remote);
        web.insert(_el$1, () => remote.getName(), _el$10);
        web.insert(_el$1, () => remote.getOwner(), _el$13);
        web.insert(_el$1, () => remote.getRepo(), _el$14);
        return _el$0;
      })()
    }));
    return _el$;
  })();
}
web.delegateEvents(["click"]);

var _tmpl$ = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-GitHub><div class=github-GitHub-content>`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[GitHubTabView]', {
  enabled: DEBUG
});
function GitHubTabView(props) {
  CONSOLE.log('Props:', props);
  let refRoot;
  const onPushBranch = () => {
    props.handlePushBranch(props.currentBranch, props.currentRemote);
  };
  const repositoryState = lib_hooks_useModelValue.useModelValue(() => props.repository, repo => ({
    absent: repo.isAbsent() || repo.isAbsentGuess(),
    empty: repo.isEmpty()
  }), (repo, onChange) => repo.onDidChangeState(onChange));
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.insert(_el$, solid.createComponent(lib_containers_githubTabHeaderContainer.default, {
      get endpoint() {
        return props.endpoint;
      },
      get token() {
        return props.token;
      },
      get currentWorkDir() {
        return props.workingDirectory;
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
      get getCurrentWorkDirs() {
        return props.getCurrentWorkDirs;
      },
      get onDidChangeWorkDirs() {
        return props.onDidChangeWorkDirs;
      }
    }), _el$2);
    web.insert(_el$2, solid.createComponent(solid.Switch, {
      get children() {
        return [solid.createComponent(solid.Match, {
          get when() {
            return props.token === null;
          },
          get children() {
            return solid.createComponent(lib_views_loadingView, {});
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.token === lib_shared_keytarStrategy.UNAUTHENTICATED;
          },
          get children() {
            return solid.createComponent(lib_views_githubLoginView, {
              get onLogin() {
                return props.handleLogin;
              }
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.token === lib_shared_keytarStrategy.INSUFFICIENT;
          },
          get children() {
            return solid.createComponent(lib_views_githubLoginView, {
              get onLogin() {
                return props.handleLogin;
              },
              tokenStatus: lib_shared_keytarStrategy.INSUFFICIENT,
              get children() {
                return _tmpl$();
              }
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.token instanceof Error;
          },
          children: "Error!"
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.isLoading;
          },
          get children() {
            return solid.createComponent(lib_views_loadingView, {});
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return repositoryState().absent;
          },
          get children() {
            return solid.createComponent(lib_views_githubBlankNolocal, {
              get openCreateDialog() {
                return props.openCreateDialog;
              },
              get openCloneDialog() {
                return props.openCloneDialog;
              }
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return repositoryState().empty;
          },
          get children() {
            return solid.createComponent(lib_views_githubBlankUninitialized, {
              get openBoundPublishDialog() {
                return props.openBoundPublishDialog;
              },
              get openGitTab() {
                return props.openGitTab;
              }
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.currentRemote.isPresent();
          },
          get children() {
            return solid.createComponent(lib_containers_remoteContainer, {
              get endpoint() {
                return props.currentRemote.getEndpoint();
              },
              get token() {
                return props.token;
              },
              get refresher() {
                return props.refresher;
              },
              get pushInProgress() {
                return props.pushInProgress;
              },
              get workingDirectory() {
                return props.workingDirectory;
              },
              get remote() {
                return props.currentRemote;
              },
              get remotes() {
                return props.remotes;
              },
              get branches() {
                return props.branches;
              },
              get aheadCount() {
                return props.aheadCount;
              },
              get handleLogin() {
                return props.handleLogin;
              },
              get handleLogout() {
                return props.handleLogout;
              },
              onPushBranch: onPushBranch
            });
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.manyRemotesAvailable;
          },
          get children() {
            return solid.createComponent(RemoteSelectorView, {
              get remotes() {
                return props.remotes;
              },
              get currentBranch() {
                return props.currentBranch;
              },
              get selectRemote() {
                return props.handleRemoteSelect;
              }
            });
          }
        }), solid.createComponent(solid.Match, {
          when: true,
          get children() {
            return solid.createComponent(GitHubBlankNoRemote, {
              get openBoundPublishDialog() {
                return props.openBoundPublishDialog;
              }
            });
          }
        })];
      }
    }));
    return _el$;
  })();
}

module.exports = GitHubTabView;
