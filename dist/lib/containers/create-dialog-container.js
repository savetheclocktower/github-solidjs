'use strict';

var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_controllers_createDialogController = require('../controllers/create-dialog-controller.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_repositoryHomeSelectionView = require('../views/repository-home-selection-view.js');
require('atom');
require('../../event-kit.js');
require('path');
require('../atom-environment.js');
require('../hooks/use-config.js');
require('../package-config.js');
require('../../package-json.js');
require('../views/create-dialog-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../tab-group.js');
require('../views/dialog-view.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../helpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../views/tabbable.js');
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');
require('../views/directory-select.js');
require('@electron/remote');
require('../views/remote-configuration-view.js');
require('../async-queue.js');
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
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../views/offline-view.js');

const DOTCOM = lib_models_endpoint.getEndpoint('github.com');
// One definition per `graphql()` document: gql.tada types a document by its
// first definition.
const CREATE_DIALOG_CONTROLLER_USER = lib_graphql_index.graphql(`
    fragment createDialogController_user on User {
      id
      ...repositoryHomeSelectionView_user
    }
  `, [lib_views_repositoryHomeSelectionView.REPOSITORY_HOME_SELECTION_VIEW_USER]);
const QUERY = lib_graphql_index.graphql(`
    query createDialogContainerQuery(
      $organizationCount: Int!
      $organizationCursor: String
    ) {
      viewer {
        ...createDialogController_user
      }
    }
  `, [CREATE_DIALOG_CONTROLLER_USER]);
function useCreateDialogContainerQuery() {
  let baseParams = {
    organizationCursor: null,
    organizationCount: lib_views_repositoryHomeSelectionView.PAGE_SIZE
  };
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.z(() => ({
    queryKey: lib_queries_keys.KEYS.createDialogContainer,
    async queryFn({
      pageParam
    }) {
      return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
    },
    initialPageParam: {
      ...baseParams
    },
    getNextPageParam(lastPage) {
      let {
        pageInfo
      } = lastPage.viewer.organizations;
      if (!pageInfo.hasNextPage) return undefined;
      return {
        ...baseParams,
        organizationCursor: pageInfo.endCursor ?? null
      };
    }
  }));
}
function CreateDialogContainer(props) {
  const fetchToken = loginModel => {
    return loginModel.getToken(DOTCOM.getLoginAccount());
  };
  const [token] = lib_hooks_useModelValue.useModelResource(() => props.loginModel, fetchToken);
  // As in the original: the dialog shows while loading, and when there's no
  // usable token, it shows (with an error) rather than staying invisible.
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_controllers_createDialogController, solid.mergeProps({
        user: null,
        isLoading: true
      }, props));
    },
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return typeof token() === 'string';
        },
        get children() {
          return solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
            get token() {
              return token();
            },
            get children() {
              return solid.createComponent(CreateDialogContainerWithValidToken, props);
            }
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return token() !== undefined;
        },
        get children() {
          return solid.createComponent(lib_controllers_createDialogController, solid.mergeProps({
            user: null,
            error: new lib_models_repositoryStates_state.GitError('You need to log in to GitHub first.', {}),
            isLoading: false
          }, props));
        }
      })];
    }
  });
}
function CreateDialogContainerWithValidToken(props) {
  const $query = useCreateDialogContainerQuery();
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_controllers_createDialogController, solid.mergeProps({
        user: null,
        isLoading: true
      }, props));
    },
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $query.isError;
        },
        get children() {
          return solid.createComponent(lib_controllers_createDialogController, solid.mergeProps({
            user: null,
            get error() {
              return $query.error;
            },
            isLoading: false
          }, props));
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $query.isSuccess;
        },
        get children() {
          return solid.createComponent(lib_controllers_createDialogController, solid.mergeProps({
            get user() {
              return $query.data.pages[0].viewer;
            },
            isLoading: false
          }, props));
        }
      })];
    }
  });
}

module.exports = CreateDialogContainer;
