'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/ui/select.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-RepositoryHome-ownerOption><img alt class=github-RepositoryHome-ownerAvatar><span class=github-RepositoryHome-ownerName>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-RepositoryHome-ownerUnwritable>(insufficient permissions)`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-RepositoryHome><span class=github-RepositoryHome-separator>/`);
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
  return index.z(() => {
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
  const currentOwner = () => options().find(o => o.id === props.selectedOwnerID) ?? options()[0];
  // solid-select keeps its own value, starting from `initialValue`. Remount
  // it whenever the owner changes other than through the picker itself (e.g.,
  // once the user's data arrives), but not after a pick, so it keeps focus.
  let lastPickedID;
  let [pickerVersion, setPickerVersion] = solid.createSignal(0);
  solid.createEffect(solid.on(() => currentOwner()?.id, id => {
    if (id !== lastPickedID) setPickerVersion(v => v + 1);
  }, {
    defer: true
  }));
  const didChangeOwner = owner => {
    lastPickedID = owner.id;
    props.didChangeOwnerID(owner.id);
  };
  // The original's `renderOwner`, used for both the options and the chosen
  // value.
  const formatOwner = owner => [(() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling;
    web.insert(_el$3, () => owner.login);
    solid.createRenderEffect(() => web.setAttribute(_el$2, "src", owner.avatarURL));
    return _el$;
  })(), solid.createComponent(solid.Show, {
    get when() {
      return web.memo(() => !!owner.disabled)() && !owner.placeholder;
    },
    get children() {
      return _tmpl$2();
    }
  })];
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
    var _el$5 = _tmpl$3(),
      _el$6 = _el$5.firstChild;
    web.insert(_el$5, solid.createComponent(solid.Show, {
      get when() {
        return pickerVersion() + 1;
      },
      keyed: true,
      children: _version => solid.createComponent(lib_views_tabbable.TabbableSelect, {
        get tabGroup() {
          return props.tabGroup;
        },
        get autofocus() {
          return props.autofocusOwner;
        },
        "class": "github-RepositoryHome-owner",
        get disabled() {
          return props.isLoading;
        },
        get options() {
          return options();
        },
        get initialValue() {
          return currentOwner();
        },
        format: formatOwner,
        isOptionDisabled: option => option.disabled,
        onChange: didChangeOwner
      })
    }), _el$6);
    web.insert(_el$5, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
      get tabGroup() {
        return props.tabGroup;
      },
      get autofocus() {
        return props.autofocusName;
      },
      mini: true,
      get buffer() {
        return props.nameBuffer;
      }
    }), null);
    return _el$5;
  })();
}

exports.PAGE_SIZE = PAGE_SIZE;
exports.REPOSITORY_HOME_SELECTION_VIEW_USER = REPOSITORY_HOME_SELECTION_VIEW_USER;
exports.default = RepositoryHomeSelectionView;
