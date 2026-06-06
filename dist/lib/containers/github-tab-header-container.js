'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_models_author = require('../models/author.js');
var lib_controllers_githubTabHeaderController = require('../controllers/github-tab-header-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_utils_console = require('../../console.js');
var lib_views_loadingView = require('../views/loading-view.js');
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
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/github-tab-header-view.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>Using token: `);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[GithubTabHeaderContainer]', {
  enabled: DEBUG
});
const QUERY = lib_graphql_index.graphql(`
  query githubTabHeaderContainerQuery {
    viewer {
      name
      email
      avatarUrl
      login
    }
  }
`);
function useGithubTabHeaderContainerQuery(queryOptions = () => ({})) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const token = lib_hooks_useGithubClient.useGithubClientToken();
  CONSOLE.log('useGithubTabHeaderContainerQuery using client:', client(), 'with token', token(), performance.now());
  return index.useQuery(() => ({
    queryKey: lib_queries_keys.KEYS.githubTabHeaderContainerQuery,
    enabled: typeof token() === 'string',
    async queryFn() {
      return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, {});
    }
  }));
}
function GithubTabHeaderContainer(props) {
  const tokenIsValid = () => {
    let result = typeof props.token === 'string' && props.token.length > 0;
    if (result) {
      CONSOLE.log('We have assurance our token is valid:', props.token);
    }
    return result;
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return !tokenIsValid();
        },
        get children() {
          return solid.createComponent(NoResult, props);
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return tokenIsValid();
        },
        get children() {
          return [(() => {
            var _el$ = _tmpl$();
              _el$.firstChild;
            web.insert(_el$, () => String(props.token), null);
            return _el$;
          })(), solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
            get token() {
              return props.token;
            },
            get children() {
              return solid.createComponent(GithubTabHeaderContainerWithValidToken, props);
            }
          })];
        }
      })];
    }
  });
}
function NoResult(props) {
  return solid.createComponent(lib_controllers_githubTabHeaderController, {
    user: lib_models_author.NULL_AUTHOR,
    get currentWorkDir() {
      return props.currentWorkDir;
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
  });
}
function GithubTabHeaderContainerWithValidToken(props) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  solid.createEffect(() => CONSOLE.log('Client changed to:', client()));
  CONSOLE.log('Props:', props);
  const $query = useGithubTabHeaderContainerQuery();
  const author = solid.createMemo(() => {
    let data = $query.data;
    CONSOLE.log('DATA:', data);
    if (!data) return lib_models_author.NULL_AUTHOR;
    let {
      email,
      name,
      avatarUrl,
      login
    } = data.viewer;
    return new lib_models_author.default(email, name, login, null, avatarUrl);
  });
  solid.createEffect(() => {
    CONSOLE.log('Query data is now:', $query.data);
  });
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isLoading;
        },
        get children() {
          return solid.createComponent(lib_views_loadingView, {});
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return solid.createComponent(NoResult, props);
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return !!$query.data;
        },
        get children() {
          return solid.createComponent(lib_controllers_githubTabHeaderController, {
            get user() {
              return author();
            },
            get currentWorkDir() {
              return props.currentWorkDir;
            },
            get contextLocked() {
              return props.contextLocked;
            },
            get getCurrentWorkDirs() {
              return props.getCurrentWorkDirs;
            },
            get changeWorkingDirectory() {
              return props.changeWorkingDirectory;
            },
            get setContextLock() {
              return props.setContextLock;
            },
            get onDidChangeWorkDirs() {
              return props.onDidChangeWorkDirs;
            }
          });
        }
      })];
    }
  });
}

exports.default = GithubTabHeaderContainer;
exports.useGithubTabHeaderContainerQuery = useGithubTabHeaderContainerQuery;
