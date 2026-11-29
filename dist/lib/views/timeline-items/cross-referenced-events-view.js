'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_views_timeAgo = require('../time-ago.js');
var lib_views_timelineItems_crossReferencedEventView = require('./cross-referenced-event-view.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../graphql.web.js');
require('../../../moment.js');
require('../issueish-badge.js');
require('../issueish-link.js');
require('url');
require('../../items/issueish-detail-item.js');
require('../../atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../atom/uri-pattern.js');
require('../../package-config.js');
require('../../../package-json.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span>in <strong>/</strong> `),
  _tmpl$2 = /*#__PURE__*/web.template(`<span>referenced this from <!> `),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class="timeline-item cross-referenced-events"><div class=info-row><span class=cross-referenced-event-header>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span>This was referenced `),
  _tmpl$5 = /*#__PURE__*/web.template(`<img class=author-avatar>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<strong>`);
const CROSS_REFERENCED_EVENTS_VIEW_NODES = lib_graphql_index.graphql(`
    fragment crossReferencedEventsView_nodes on CrossReferencedEvent {
      id
      referencedAt
      isCrossRepository
      actor {
        login
        avatarUrl
      }
      source {
        __typename
        ... on RepositoryNode {
          repository {
            name
            owner {
              login
            }
          }
        }
      }
      ...crossReferencedEventView_item
    }
  `, [lib_views_timelineItems_crossReferencedEventView.CROSS_REFERENCED_EVENT_VIEW_ITEM]);
const SOURCE_TYPE_LABEL = {
  PullRequest: 'a pull request',
  Issue: 'an issue'
};
/** A run of consecutive references to this issue or pull request. */
function CrossReferencedEventsView(props) {
  const first = () => props.nodes[0];
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      "class": "pre-timeline-item-icon",
      icon: "bookmark"
    }), _el$3);
    web.insert(_el$3, solid.createComponent(solid.Show, {
      get when() {
        return props.nodes.length === 1;
      },
      get fallback() {
        return (() => {
          var _el$12 = _tmpl$4();
            _el$12.firstChild;
          web.insert(_el$12, solid.createComponent(lib_views_timeAgo, {
            get time() {
              return first().referencedAt;
            },
            displayStyle: "long"
          }), null);
          return _el$12;
        })();
      },
      get children() {
        var _el$4 = _tmpl$2(),
          _el$5 = _el$4.firstChild,
          _el$11 = _el$5.nextSibling;
          _el$11.nextSibling;
        web.insert(_el$4, solid.createComponent(solid.Show, {
          get when() {
            return first().actor;
          },
          children: actor => [(() => {
            var _el$15 = _tmpl$5();
            solid.createRenderEffect(_p$ => {
              var _v$ = actor().avatarUrl,
                _v$2 = actor().login,
                _v$3 = actor().login;
              _v$ !== _p$.e && web.setAttribute(_el$15, "src", _p$.e = _v$);
              _v$2 !== _p$.t && web.setAttribute(_el$15, "alt", _p$.t = _v$2);
              _v$3 !== _p$.a && web.setAttribute(_el$15, "title", _p$.a = _v$3);
              return _p$;
            }, {
              e: undefined,
              t: undefined,
              a: undefined
            });
            return _el$15;
          })(), (() => {
            var _el$16 = _tmpl$6();
            web.insert(_el$16, () => actor().login);
            return _el$16;
          })(), ' ']
        }), _el$5);
        web.insert(_el$4, () => SOURCE_TYPE_LABEL[first().source.__typename], _el$11);
        web.insert(_el$4, solid.createComponent(solid.Show, {
          get when() {
            return first().isCrossRepository;
          },
          get children() {
            var _el$8 = _tmpl$(),
              _el$9 = _el$8.firstChild,
              _el$1 = _el$9.nextSibling,
              _el$10 = _el$1.firstChild;
            web.insert(_el$1, () => first().source.repository.owner.login, _el$10);
            web.insert(_el$1, () => first().source.repository.name, null);
            return _el$8;
          }
        }), null);
        web.insert(_el$4, solid.createComponent(lib_views_timeAgo, {
          get time() {
            return first().referencedAt;
          },
          displayStyle: "long"
        }), null);
        return _el$4;
      }
    }));
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return props.nodes;
      },
      children: node => solid.createComponent(lib_views_timelineItems_crossReferencedEventView.default, {
        item: node
      })
    }), null);
    return _el$;
  })();
}

exports.CROSS_REFERENCED_EVENTS_VIEW_NODES = CROSS_REFERENCED_EVENTS_VIEW_NODES;
exports.default = CrossReferencedEventsView;
