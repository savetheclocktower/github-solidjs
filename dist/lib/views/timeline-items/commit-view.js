'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atom_octicon = require('../../atom/octicon.js');
var lib_graphql_index = require('../../graphql/index.js');
require('../../../index2.js');
require('../../../_commonjsHelpers.js');
require('../../../graphql.web.js');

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
          solid.createRenderEffect(_p$ => {
            var _v$8 = props.commit.message,
              _v$9 = props.commit.messageHeadlineHTML;
            _v$8 !== _p$.e && web.setAttribute(_el$8, "title", _p$.e = _v$8);
            _v$9 !== _p$.t && (_el$8.innerHTML = _p$.t = _v$9);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$8;
        })();
      },
      get children() {
        var _el$6 = _tmpl$2();
        _el$6.addEventListener("click", () => props.openCommit({
          sha: props.commit.sha
        }));
        solid.createRenderEffect(_p$ => {
          var _v$3 = props.commit.message,
            _v$4 = props.commit.messageHeadlineHTML;
          _v$3 !== _p$.e && web.setAttribute(_el$6, "title", _p$.e = _v$3);
          _v$4 !== _p$.t && (_el$6.innerHTML = _p$.t = _v$4);
          return _p$;
        }, {
          e: undefined,
          t: undefined
        });
        return _el$6;
      }
    }));
    web.insert(_el$7, () => props.commit.sha.slice(0, 8));
    solid.createRenderEffect(_p$ => {
      var _v$5 = author()?.avatarUrl,
        _v$6 = author()?.user?.login ?? author()?.name ?? '',
        _v$7 = props.commit.commitUrl;
      _v$5 !== _p$.e && web.setAttribute(_el$3, "src", _p$.e = _v$5);
      _v$6 !== _p$.t && web.setAttribute(_el$3, "title", _p$.t = _v$6);
      _v$7 !== _p$.a && web.setAttribute(_el$7, "href", _p$.a = _v$7);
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
