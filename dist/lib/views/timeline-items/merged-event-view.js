'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_views_timeAgo = require('../time-ago.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../graphql.web.js');
require('../../../moment.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=merged-event><span class=merged-event-header><span class=username></span> merged <!> into <span class=merge-ref></span> on `),
  _tmpl$2 = /*#__PURE__*/web.template(`<img class=author-avatar>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span class=sha>`);
const MERGED_EVENT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment mergedEventView_item on MergedEvent {
    actor {
      avatarUrl
      login
    }
    commit {
      oid
    }
    mergeRefName
    createdAt
  }
`);
function MergedEventView(props) {
  const actor = () => props.item.actor;
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$1 = _el$4.nextSibling,
      _el$6 = _el$1.nextSibling,
      _el$8 = _el$6.nextSibling;
      _el$8.nextSibling;
    web.insert(_el$, solid.createComponent(lib_atom_octicon, {
      "class": "pre-timeline-item-icon",
      icon: "git-merge"
    }), _el$2);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return actor();
      },
      children: a => (() => {
        var _el$10 = _tmpl$2();
        solid.createRenderEffect(_p$ => {
          var _v$ = a().avatarUrl,
            _v$2 = a().login,
            _v$3 = a().login;
          _v$ !== _p$.e && web.setAttribute(_el$10, "src", _p$.e = _v$);
          _v$2 !== _p$.t && web.setAttribute(_el$10, "alt", _p$.t = _v$2);
          _v$3 !== _p$.a && web.setAttribute(_el$10, "title", _p$.a = _v$3);
          return _p$;
        }, {
          e: undefined,
          t: undefined,
          a: undefined
        });
        return _el$10;
      })()
    }), _el$2);
    web.insert(_el$3, () => actor()?.login ?? 'someone');
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return props.item.commit;
      },
      fallback: "a commit",
      children: commit => ["commit ", (() => {
        var _el$11 = _tmpl$3();
        web.insert(_el$11, () => commit().oid.slice(0, 8));
        return _el$11;
      })()]
    }), _el$1);
    web.insert(_el$8, () => props.item.mergeRefName);
    web.insert(_el$2, solid.createComponent(lib_views_timeAgo, {
      get time() {
        return props.item.createdAt;
      },
      displayStyle: "long"
    }), null);
    return _el$;
  })();
}

exports.MERGED_EVENT_VIEW_ITEM = MERGED_EVENT_VIEW_ITEM;
exports.default = MergedEventView;
