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

var _tmpl$ = /*#__PURE__*/web.template(`<span class=sha>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=head-ref-force-pushed-event><span class=head-ref-force-pushed-event-header><span class=username></span> force-pushed the <!> branch from <!> to <!> at `),
  _tmpl$3 = /*#__PURE__*/web.template(`<img class=author-avatar>`);
const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment headRefForcePushedEventView_item on HeadRefForcePushedEvent {
    actor {
      avatarUrl
      login
    }
    beforeCommit {
      oid
    }
    afterCommit {
      oid
    }
    createdAt
  }
`);
const HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = lib_graphql_index.graphql(`
  fragment headRefForcePushedEventView_issueish on PullRequest {
    headRefName
    headRepositoryOwner {
      login
    }
    repository {
      owner {
        login
      }
    }
  }
`);
function ShortSha(props) {
  return solid.createComponent(solid.Show, {
    get when() {
      return props.commit;
    },
    get fallback() {
      return props.fallback;
    },
    children: commit => (() => {
      var _el$ = _tmpl$();
      web.insert(_el$, () => commit().oid.slice(0, 8));
      return _el$;
    })()
  });
}
function HeadRefForcePushedEventView(props) {
  const actor = () => props.item.actor;
  // A branch on a fork reads as "owner:branch", as on github.com.
  const branch = () => {
    const {
      headRefName,
      headRepositoryOwner,
      repository
    } = props.issueish;
    const owner = headRepositoryOwner?.login;
    return owner && owner !== repository.owner.login ? `${owner}:${headRefName}` : headRefName;
  };
  return (() => {
    var _el$2 = _tmpl$2(),
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.firstChild,
      _el$5 = _el$4.nextSibling,
      _el$10 = _el$5.nextSibling,
      _el$6 = _el$10.nextSibling,
      _el$11 = _el$6.nextSibling,
      _el$8 = _el$11.nextSibling,
      _el$12 = _el$8.nextSibling;
      _el$12.nextSibling;
    web.insert(_el$2, solid.createComponent(lib_atom_octicon, {
      "class": "pre-timeline-item-icon",
      icon: "repo-force-push"
    }), _el$3);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return actor();
      },
      children: a => (() => {
        var _el$13 = _tmpl$3();
        solid.createRenderEffect(_p$ => {
          var _v$ = a().avatarUrl,
            _v$2 = a().login,
            _v$3 = a().login;
          _v$ !== _p$.e && web.setAttribute(_el$13, "src", _p$.e = _v$);
          _v$2 !== _p$.t && web.setAttribute(_el$13, "alt", _p$.t = _v$2);
          _v$3 !== _p$.a && web.setAttribute(_el$13, "title", _p$.a = _v$3);
          return _p$;
        }, {
          e: undefined,
          t: undefined,
          a: undefined
        });
        return _el$13;
      })()
    }), _el$3);
    web.insert(_el$4, () => actor()?.login ?? 'someone');
    web.insert(_el$3, branch, _el$10);
    web.insert(_el$3, solid.createComponent(ShortSha, {
      get commit() {
        return props.item.beforeCommit;
      },
      fallback: "an old commit"
    }), _el$11);
    web.insert(_el$3, solid.createComponent(ShortSha, {
      get commit() {
        return props.item.afterCommit;
      },
      fallback: "a new commit"
    }), _el$12);
    web.insert(_el$3, solid.createComponent(lib_views_timeAgo, {
      get time() {
        return props.item.createdAt;
      },
      displayStyle: "long"
    }), null);
    return _el$2;
  })();
}

exports.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH = HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ISSUEISH;
exports.HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM = HEAD_REF_FORCE_PUSHED_EVENT_VIEW_ITEM;
exports.default = HeadRefForcePushedEventView;
