'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index$1 = require('../../index5.js');
var index = require('../../index7.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_tabbable = require('./tabbable.js');
require('../../graphql.web.js');
require('../../console.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../../worker-manager.js');
require('atom');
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
require('../models/author.js');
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
require('./loading-view.js');
require('../shared/keytar-strategy.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-RepositoryName><span class=github-RepositoryHome-separator>/`),
  _tmpl$2 = /*#__PURE__*/web.template(`<img alt=""class=github-RepositoryHome-ownerAvatar>`);
const PAGE_DELAY = 500;
const PAGE_SIZE = 50;
const REPOSITORY_HOME_SELECTION_VIEW_USER = lib_graphql_index.graphql(`
  fragment repositoryHomeSelectionView_user on User {
    id
    login
    avatarUrl(size: 24)
    organizations(first: $organizationCount, after: $organizationCursor) {
      pageInfo {
        hasNextPage
        endCursor
      }

      edges {
        cursor
        node {
          id
          login
          avatarUrl(size: 24)
          viewerCanCreateRepositories
        }
      }
    }
  }
`);
const QUERY = lib_graphql_index.graphql(`
    query repositoryHomeSelectionViewQuery(
      $id: ID!
      $organizationCount: Int!
      $organizationCursor: String
    ) {
      node(id: $id) {
        ... on User {
          ...repositoryHomeSelectionView_user
        }
      }
    }
  `, [REPOSITORY_HOME_SELECTION_VIEW_USER]);
function createInfiniteHomeSelectionQuery(id) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const baseParams = () => ({
    id,
    organizationCount: PAGE_SIZE,
    organizationCursor: null
  });
  const enabled = () => typeof id === 'string' && id.length > 0;
  return index$1.useInfiniteQuery(() => {
    return {
      enabled: enabled(),
      queryKey: lib_queries_keys.KEYS.homeSelection(id),
      async queryFn({
        pageParam
      }) {
        let result = await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
        return result;
      },
      initialPageParam: baseParams(),
      getNextPageParam(lastPage) {
        let {
          pageInfo
        } = lastPage.user.organizations;
        if (!pageInfo.hasNextPage) {
          return undefined;
        }
        return {
          ...baseParams(),
          cursor: pageInfo.endCursor
        };
      }
    };
  });
}
function RepositoryHomeSelectionView(rawProps) {
  const props = solid.mergeProps({
    autofocusOwner: false,
    autofocusName: false
  }, rawProps);
  const options = solid.createMemo(() => {
    if (!props.user) return [];
    let result = [{
      id: props.user.id,
      login: props.user.login,
      avatarURL: props.user.avatarUrl,
      disabled: false
    }];
    for (let edge of props.user.organizations.edges ?? []) {
      if (!edge?.node) continue;
      let {
        node
      } = edge;
      result.push({
        id: node.id,
        login: node.login,
        avatarURL: node.avatarUrl,
        disabled: !node.viewerCanCreateRepositories
      });
    }
    if ($query.isFetchingNextPage) {
      result.push({
        id: 'loading',
        login: 'Loading…',
        avatarURL: '',
        disabled: true,
        placeholder: true
      });
    }
    return result;
  });
  const $query = createInfiniteHomeSelectionQuery(props.user?.id ?? '');
  const schedulePageLoad = () => {
    if ($query.hasNextPage && !$query.isFetchingNextPage) {
      $query.fetchNextPage();
    }
    if (!$query.hasNextPage && interval) {
      clearInterval(interval);
    }
  };
  const didChangeOwner = owner => props.didChangeOwnerID(owner.id);
  const currentOwner = () => options().find(o => o.id === props.selectedOwnerID) ?? options()[0];
  solid.onMount(() => schedulePageLoad());
  let interval;
  // Once we successfully fetch the first page, schedule subsequent page loads
  // every half-second until we have the whole list.
  solid.createEffect(() => {
    solid.on(() => $query.isSuccess, () => {
      interval = setInterval(schedulePageLoad, PAGE_DELAY);
    });
  });
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild;
    web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableSelect, {
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      get autofocus() {
        return props.autofocusOwner;
      },
      "class": "github-RepositoryHome-owner",
      isOptionDisabled: option => option.disabled,
      get disabled() {
        return props.isLoading;
      },
      optionToValue: option => option,
      value: currentOwner,
      onChange: didChangeOwner,
      get children() {
        return solid.createComponent(solid.For, {
          get each() {
            return options();
          },
          children: owner => solid.createComponent(index.Option, {
            get option() {
              return owner.login;
            },
            get children() {
              return [(() => {
                var _el$3 = _tmpl$2();
                solid.createRenderEffect(() => web.setAttribute(_el$3, "src", owner.avatarURL));
                return _el$3;
              })(), web.memo(() => owner.login)];
            }
          })
        });
      }
    }), _el$2);
    web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      get autofocus() {
        return props.autofocusName;
      },
      mini: true,
      get buffer() {
        return props.nameBuffer;
      }
    }), null);
    return _el$;
  })();
}

exports.PAGE_SIZE = PAGE_SIZE;
exports.REPOSITORY_HOME_SELECTION_VIEW_USER = REPOSITORY_HOME_SELECTION_VIEW_USER;
exports.default = RepositoryHomeSelectionView;
