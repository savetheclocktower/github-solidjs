'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_views_issueishBadge = require('../issueish-badge.js');
var lib_views_issueishLink = require('../issueish-link.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../graphql.web.js');
require('url');
require('../../items/issueish-detail-item.js');
require('../../atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../atom/uri-pattern.js');
require('../../package-config.js');
require('../../../package-json.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=cross-referenced-event-private>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=cross-referenced-event><div class=cross-referenced-event-label><span class=cross-referenced-event-label-title></span></div><div class=cross-referenced-event-state>`);
const CROSS_REFERENCED_EVENT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment crossReferencedEventView_item on CrossReferencedEvent {
    id
    isCrossRepository
    source {
      __typename
      ... on Issue {
        number
        title
        url
        issueState: state
      }
      ... on PullRequest {
        number
        title
        url
        prState: state
      }
      ... on RepositoryNode {
        repository {
          name
          isPrivate
          owner {
            login
          }
        }
      }
    }
  }
`);
/** One referencing issue or pull request: title, number, privacy, state. */
function CrossReferencedEventView(props) {
  const source = () => props.item.source;
  const repo = () => source().repository;
  const repoLabel = () => `${repo().owner.login}/${repo().name}`;
  // Same-repository references read "#12"; others "owner/repo#12".
  const numberLabel = () => props.item.isCrossRepository ? `${repoLabel()}#${source().number}` : `#${source().number}`;
  const state = () => {
    const s = source();
    return s.__typename === 'Issue' ? s.issueState : s.prState;
  };
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$5 = _el$2.nextSibling;
    web.insert(_el$3, () => source().title);
    web.insert(_el$2, solid.createComponent(lib_views_issueishLink.default, {
      get url() {
        return source().url;
      },
      "class": "cross-referenced-event-label-number",
      get children() {
        return numberLabel();
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return repo().isPrivate;
      },
      get children() {
        var _el$4 = _tmpl$();
        web.insert(_el$4, solid.createComponent(lib_atom_octicon, {
          icon: "lock",
          get title() {
            return `Only people who can see ${repoLabel()} will see this reference.`;
          }
        }));
        return _el$4;
      }
    }), _el$5);
    web.insert(_el$5, solid.createComponent(lib_views_issueishBadge, {
      get type() {
        return source().__typename;
      },
      get state() {
        return state();
      }
    }));
    return _el$;
  })();
}

exports.CROSS_REFERENCED_EVENT_VIEW_ITEM = CROSS_REFERENCED_EVENT_VIEW_ITEM;
exports.default = CrossReferencedEventView;
