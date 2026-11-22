'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index$1 = require('../../index3.js');
var index = require('../../index6.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_tabbable = require('./tabbable.js');
require('../../graphql.web.js');
require('../../console.js');
require('./query-error-view.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../../helpers.js');
require('atom');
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
require('../models/author.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');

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
// `node(id:)` can return any kind of node; only a user has organizations.
function organizationsOf(page) {
  let node = page.node;
  return node && 'organizations' in node ? node.organizations : null;
}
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
        let pageInfo = organizationsOf(lastPage)?.pageInfo;
        if (!pageInfo?.hasNextPage) {
          return undefined;
        }
        return {
          ...baseParams(),
          organizationCursor: pageInfo.endCursor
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
  const $query = createInfiniteHomeSelectionQuery(props.user?.id ?? '');
  const options = solid.createMemo(() => {
    if (!props.user) return [];
    let result = [{
      id: props.user.id,
      login: props.user.login,
      avatarURL: props.user.avatarUrl,
      disabled: false
    }];
    // This view's own query re-fetches from the first page, so once it has
    // any pages, they supersede the first page that arrived with `user`.
    let pages = $query.data?.pages ?? [];
    let edges = pages.length ? pages.flatMap(page => organizationsOf(page)?.edges ?? []) : props.user.organizations.edges ?? [];
    for (let edge of edges) {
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
  solid.createEffect(solid.on(() => $query.isSuccess, isSuccess => {
    if (isSuccess && !interval) {
      interval = setInterval(schedulePageLoad, PAGE_DELAY);
    }
  }));
  solid.onCleanup(() => clearInterval(interval));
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
