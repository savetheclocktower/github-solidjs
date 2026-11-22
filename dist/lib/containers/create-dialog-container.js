'use strict';

var index = require('../../index3.js');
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
require('../atom-environment.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../package-config.js');
require('../views/create-dialog-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../tab-group.js');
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
require('../../index6.js');
require('../atom/atom-text-editor.js');
require('../views/directory-select.js');
require('@electron/remote');
require('../views/remote-configuration-view.js');
require('../../graphql.web.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');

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
      if (!pageInfo.hasNextPage) return undefined;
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
