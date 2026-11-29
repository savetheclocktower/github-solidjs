'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_containers_githubTabHeaderContainer = require('../containers/github-tab-header-container.js');
var lib_containers_remoteContainer = require('../containers/remote-container.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_utils_console = require('../../console.js');
var lib_views_githubBlankNolocal = require('./github-blank-nolocal.js');
var lib_views_githubBlankNoremote = require('./github-blank-noremote.js');
var lib_views_githubBlankUninitialized = require('./github-blank-uninitialized.js');
var lib_views_githubLoginView = require('./github-login-view.js');
var lib_views_loadingView = require('./loading-view.js');
var lib_views_queryErrorView = require('./query-error-view.js');
var lib_views_remoteSelectorView = require('./remote-selector-view.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('./github-tab-header-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../queries/keys.js');
require('../controllers/remote-controller.js');
require('../controllers/issueish-searches-controller.js');
require('../atom-environment.js');
require('../models/search.js');
require('../containers/current-pull-request-container.js');
require('../controllers/issueish-list-controller.js');
require('@electron/remote');
require('../atom/menu-context.js');
require('../models/issueish.js');
require('../../moment.js');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('./check-run-view.js');
require('./github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('./issueish-link.js');
require('../items/issueish-detail-item.js');
require('./check-suite-view.js');
require('./issueish-list-view.js');
require('./accordion.js');
require('./query-error-tile.js');
require('./status-donut-chart.js');
require('./donut-chart.js');
require('./time-ago.js');
require('./create-pull-request-tile.js');
require('../containers/issueish-search-container.js');
require('../items/reviews-item.js');
require('child_process');
require('./error-view.js');
require('./offline-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-GitHub><div class=github-GitHub-content>`);
const DEBUG = false;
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
          get children() {
            return solid.createComponent(lib_views_queryErrorView.default, {
              get error() {
                return props.token;
              },
              get login() {
                return props.handleLogin;
              },
              get retry() {
                return props.handleTokenRetry;
              },
              get logout() {
                return props.handleLogout;
              }
            });
          }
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
            return solid.createComponent(lib_views_remoteSelectorView, {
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
            return solid.createComponent(lib_views_githubBlankNoremote, {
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
