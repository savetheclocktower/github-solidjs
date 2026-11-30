'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
var lib_helpers = require('../../../helpers.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../graphql.web.js');
require('atom');
require('../../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../items/changed-file-item.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../package-config.js');
require('../../../package-json.js');
require('../../items/file-patch-pane-item.js');
require('../../atom/base-pane-item.js');
require('../../../event-kit.js');
require('../../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<img class=author-avatar alt="committer's avatar">`),
  _tmpl$2 = /*#__PURE__*/web.template(`<button class=open-commit-detail-button>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=commit><span class=commit-author><img class=author-avatar alt="author's avatar"></span><p class=commit-message-headline></p><a class=commit-sha>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span>`);
const COMMIT_VIEW_COMMIT = lib_graphql_index.graphql(`
  fragment commitView_commit on Commit {
    author {
      name
      avatarUrl
      user {
        login
      }
    }
    committer {
      name
      email
      avatarUrl
      user {
        login
      }
    }
    authoredByCommitter
    sha: oid
    message
    messageHeadlineHTML
    commitUrl
  }
`);
// Whether to show only the author's avatar. Commits made on github.com list
// "GitHub" as the committer, which isn't worth a second avatar.
function authoredByCommitter(commit) {
  if (commit.authoredByCommitter) return true;
  // Commits made on github.com: name "GitHub", email "noreply@github.com".
  if (commit.committer?.email === 'noreply@github.com') return true;
  return commit.committer?.name === 'GitHub' && !commit.committer.user;
}
/** One commit in a "pushed commits" timeline item. */
function CommitView(props) {
  const author = () => props.commit.author;
  const committer = () => props.commit.committer;
  const headline = () => Array.from(lib_helpers.sanitizeHTML(props.commit.messageHeadlineHTML).childNodes);
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$5 = _el$2.nextSibling,
      _el$7 = _el$5.nextSibling;
    web.insert(_el$, solid.createComponent(lib_atom_octicon, {
      "class": "pre-timeline-item-icon",
      icon: "git-commit"
    }), _el$2);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return !authoredByCommitter(props.commit);
      },
      get children() {
        var _el$4 = _tmpl$();
        solid.createRenderEffect(_p$ => {
          var _v$ = committer()?.avatarUrl,
            _v$2 = committer()?.user?.login ?? committer()?.name ?? '';
          _v$ !== _p$.e && web.setAttribute(_el$4, "src", _p$.e = _v$);
          _v$2 !== _p$.t && web.setAttribute(_el$4, "title", _p$.t = _v$2);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$4;
      }
    }), null);
    web.insert(_el$5, solid.createComponent(solid.Show, {
      get when() {
        return props.onBranch;
      },
      get fallback() {
        return (() => {
          var _el$8 = _tmpl$4();
          web.insert(_el$8, headline);
          solid.createRenderEffect(() => web.setAttribute(_el$8, "title", props.commit.message));
          return _el$8;
        })();
      },
      get children() {
        var _el$6 = _tmpl$2();
        _el$6.addEventListener("click", () => props.openCommit({
          sha: props.commit.sha
        }));
        web.insert(_el$6, headline);
        solid.createRenderEffect(() => web.setAttribute(_el$6, "title", props.commit.message));
        return _el$6;
      }
    }));
    web.insert(_el$7, () => props.commit.sha.slice(0, 8));
    solid.createRenderEffect(_p$ => {
      var _v$3 = author()?.avatarUrl,
        _v$4 = author()?.user?.login ?? author()?.name ?? '',
        _v$5 = props.commit.commitUrl;
      _v$3 !== _p$.e && web.setAttribute(_el$3, "src", _p$.e = _v$3);
      _v$4 !== _p$.t && web.setAttribute(_el$3, "title", _p$.t = _v$4);
      _v$5 !== _p$.a && web.setAttribute(_el$7, "href", _p$.a = _v$5);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$;
  })();
}

exports.COMMIT_VIEW_COMMIT = COMMIT_VIEW_COMMIT;
exports.default = CommitView;
