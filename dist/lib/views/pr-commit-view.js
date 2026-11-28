'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var moment = require('../../moment.js');
var lib_emoji = require('../emoji.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
require('../../_commonjsHelpers.js');
require('../../graphql.web.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button class=github-PrCommitView-moreButton> more...`),
  _tmpl$2 = /*#__PURE__*/web.template(`<pre class=github-PrCommitView-moreText>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-PrCommitView-container><div class=github-PrCommitView-commit><h3 class=github-PrCommitView-title></h3><div class=github-PrCommitView-meta><img class=github-PrCommitView-avatar alt="committer avatar"title="committer avatar"><span class=github-PrCommitView-metaText> committed </span></div></div><div class=github-PrCommitView-sha><a>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<button class="github-PrCommitView-messageHeadline is-button">`),
  _tmpl$5 = /*#__PURE__*/web.template(`<span class=github-PrCommitView-messageHeadline>`);
const PR_COMMIT_VIEW_ITEM = lib_graphql_index.graphql(`
  fragment prCommitView_item on Commit {
    committer {
      avatarUrl
      name
      date
    }
    messageHeadline
    messageBody
    shortSha: abbreviatedOid
    sha: oid
    url
  }
`);
function PullRequestCommitView(props) {
  const [showMessageBody, setShowMessageBody] = solid.createSignal(false);
  const toggleShowMessageBody = () => setShowMessageBody(prev => !prev);
  const humanizeTimeSince = date => date ? moment.moment(date).fromNow() : '';
  const openCommitDetailItem = () => props.openCommit({
    sha: props.item.sha
  });
  const messageHeadline = () => props.item.messageHeadline;
  const committer = () => props.item.committer;
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$6 = _el$3.nextSibling,
      _el$7 = _el$6.firstChild,
      _el$8 = _el$7.nextSibling,
      _el$9 = _el$8.firstChild,
      _el$1 = _el$2.nextSibling,
      _el$10 = _el$1.firstChild;
    web.insert(_el$3, (() => {
      var _c$ = web.memo(() => !!props.onBranch);
      return () => _c$() ? (() => {
        var _el$11 = _tmpl$4();
        _el$11.addEventListener("click", openCommitDetailItem);
        web.insert(_el$11, () => lib_emoji.emojify(messageHeadline()));
        return _el$11;
      })() : (() => {
        var _el$12 = _tmpl$5();
        web.insert(_el$12, () => lib_emoji.emojify(messageHeadline()));
        return _el$12;
      })();
    })(), null);
    web.insert(_el$3, solid.createComponent(solid.Show, {
      get when() {
        return props.item.messageBody;
      },
      get children() {
        var _el$4 = _tmpl$(),
          _el$5 = _el$4.firstChild;
        _el$4.addEventListener("click", toggleShowMessageBody);
        web.insert(_el$4, () => showMessageBody() ? 'hide' : 'show', _el$5);
        return _el$4;
      }
    }), null);
    web.insert(_el$8, () => committer().name, _el$9);
    web.insert(_el$8, () => humanizeTimeSince(committer().date), null);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return showMessageBody();
      },
      get children() {
        var _el$0 = _tmpl$2();
        web.insert(_el$0, () => lib_emoji.emojify(props.item.messageBody));
        return _el$0;
      }
    }), null);
    web.insert(_el$10, () => props.item.shortSha);
    solid.createRenderEffect(_p$ => {
      var _v$ = committer().avatarUrl,
        _v$2 = props.item.url,
        _v$3 = `open commit ${props.item.shortSha} on GitHub.com`;
      _v$ !== _p$.e && web.setAttribute(_el$7, "src", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$10, "href", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$10, "title", _p$.a = _v$3);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$;
  })();
}

exports.PR_COMMIT_VIEW_ITEM = PR_COMMIT_VIEW_ITEM;
exports.default = PullRequestCommitView;
