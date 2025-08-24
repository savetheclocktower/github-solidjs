'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var index = require('../../index-Br9Te2i6.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-FilePatchView-metaControls><button>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-FilePatchView-meta><div class=github-FilePatchView-metaContainer><header class=github-FilePatchView-metaHeader><h3 class=github-FilePatchView-metaTitle></h3></header><div class=github-FilePatchView-metaDetails>`);
function FilePatchMetaView(props) {
  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };
  const metaButtonClassNames = () => index.classnames('github-FilePatchView-metaButton', 'icon', props.actionIcon);
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.firstChild,
      _el$7 = _el$3.nextSibling;
    web.insert(_el$4, () => props.title);
    web.insert(_el$3, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        var _el$5 = _tmpl$(),
          _el$6 = _el$5.firstChild;
        web.addEventListener(_el$6, "click", props.action, true);
        web.insert(_el$6, () => props.actionText);
        solid.createRenderEffect(() => web.className(_el$6, metaButtonClassNames()));
        return _el$5;
      }
    }), null);
    web.insert(_el$7, () => props.children);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = FilePatchMetaView;
