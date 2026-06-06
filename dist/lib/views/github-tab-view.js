'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_containers_githubTabHeaderContainer = require('../containers/github-tab-header-container.js');
var lib_containers_remoteContainer = require('../containers/remote-container.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_utils_console = require('../../console.js');
var lib_views_githubBlankNolocal = require('./github-blank-nolocal.js');
var lib_views_githubBlankUninitialized = require('./github-blank-uninitialized.js');
var lib_views_githubLoginView = require('./github-login-view.js');
var lib_views_loadingView = require('./loading-view.js');
require('../../index5.js');
require('../models/author.js');
require('../controllers/github-tab-header-controller.js');
require('atom');
require('../../worker-manager.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/patch/file.js');
require('../models/branch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./github-tab-header-view.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('./query-error-view.js');
require('./error-view.js');
require('../queries/keys.js');
require('../controllers/remote-controller.js');
require('../controllers/issueish-searches-controller.js');
require('../models/search.js');
require('../containers/current-pull-request-container.js');
require('../controllers/issueish-list-controller.js');
require('../models/issueish.js');
require('../../moment.js');
require('../models/build-status.js');
require('../../check-suites-accumulator.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../models/repository.js');
require('../action-pipeline.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/cloning.js');
require('../models/repository-states/destroyed.js');
require('../models/repository-states/empty.js');
require('../models/repository-states/initializing.js');
require('../models/repository-states/present.js');
require('../models/discard-history.js');
require('../models/discard-history-stores.js');
require('../models/workspace-change-observer.js');
require('../models/event-logger.js');
require('../models/repository-states/too-large.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('./emoji-reactions-view.js');
require('../controllers/reaction-picker-controller.js');
require('./reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('./actionable-review-view.js');
require('./checkout-button.js');
require('./time-ago.js');
require('../hooks/use-github-login.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('../containers/comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('./issue-detail-view.js');
require('../controllers/issue-timeline-controller.js');
require('./timeline-items/cross-referenced-events-view.js');
require('./timeline-items/crossed-referenced-event-view.js');
require('./timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('./issueish-badge.js');
require('./pr-commits-view.js');
require('./pr-commit-view.js');
require('./pr-status-context-view.js');
require('./status-donut-chart.js');
require('./donut-chart.js');
require('./reviews-footer-view.js');
require('./issueish-list-view.js');
require('./accordion.js');
require('./query-error-tile.js');
require('./create-pull-request-tile.js');
require('../containers/issueish-search-container.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>Your token no longer has sufficient authorizations. Please re-authenticate and generate a new one.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p>Temporary (remote selector)`),
  _tmpl$3 = /*#__PURE__*/web.template(`<p>Temporary (github blank no remote)`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class=github-Github><div class=github-GitHub-content>`);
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
  solid.createEffect(() => {
    CONSOLE.log('props.currentRemote changed to', props.currentRemote);
  });
  return (() => {
    var _el$ = _tmpl$4(),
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
            return props.repository.isAbsent() || props.repository.isAbsentGuess();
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
            return props.repository.isEmpty();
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
              get workspace() {
                return props.workspace;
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
            return _tmpl$2();
          }
        }), solid.createComponent(solid.Match, {
          when: true,
          get children() {
            return _tmpl$3();
          }
        })];
      }
    }));
    return _el$;
  })();
}

module.exports = GitHubTabView;
