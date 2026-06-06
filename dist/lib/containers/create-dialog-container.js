'use strict';

var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_models_modelObserver = require('../models/model-observer.js');
var lib_controllers_createDialogController = require('../controllers/create-dialog-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_repositoryHomeSelectionView = require('../views/repository-home-selection-view.js');
require('atom');
require('../../event-kit.js');
require('path');
require('../hooks/use-config.js');
require('../views/create-dialog-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../tab-group.js');
require('../views/dialog-view.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../worker-manager.js');
require('electron');
require('querystring');
require('../../index.js');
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
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/repository-states/cache/keys.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../views/tabbable.js');
require('../../index7.js');
require('../views/directory-select.js');
require('../views/remote-configuration-view.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');

const DOTCOM = lib_models_endpoint.getEndpoint('github.com');
const QUERY = lib_graphql_index.graphql(`
    fragment createDialogController_user on User {
      id
      ...repositoryHomeSelectionView_user
    }
    query createDialogContainerQuery(
      $organizationCount: Int!
      $organizationCursor: String
    ) {
      viewer {
        ...createDialogController_user
      }
    }
  `, [lib_views_repositoryHomeSelectionView.REPOSITORY_HOME_SELECTION_VIEW_USER]);
function useCreateDialogContainerQuery() {
  let baseParams = {
    organizationCursor: null,
    organizationCount: lib_views_repositoryHomeSelectionView.PAGE_SIZE
  };
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useInfiniteQuery(() => ({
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
      return {
        ...baseParams,
        organizationCursor: pageInfo.endCursor ?? null
      };
    }
  }));
}
function CreateDialogContainer(props) {
  const [token, setToken] = solid.createSignal(null);
  const fetchToken = loginModel => {
    return loginModel.getToken(DOTCOM.getLoginAccount());
  };
  const didUpdateToken = (_, newData) => setToken(newData);
  const tokenObserver = new lib_models_modelObserver({
    fetchData: fetchToken,
    didUpdate: didUpdateToken
  });
  tokenObserver.setActiveModel(props.loginModel);
  return solid.createComponent(solid.Switch, {
    get children() {
      return solid.createComponent(solid.Match, {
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
      });
    }
  });
}
function CreateDialogContainerWithValidToken(props) {
  const $query = useCreateDialogContainerQuery();
  return solid.createComponent(solid.Switch, {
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
