'use strict';

var web = require('../../web.js');
var moment = require('../../moment.js');
var lib_emoji = require('../emoji.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_controllers_multiFilePatchController = require('../controllers/multi-file-patch-controller.js');
var lib_packageConfig = require('../package-config.js');
require('../../_commonjsHelpers.js');
require('../atom-environment.js');
require('path');
require('../../composite-git-strategy.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../package-json.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('./multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('./file-patch-header-view.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('./hunk-header-view.js');
require('../../keystroke.js');
require('../atom/tooltip.js');

var _tmpl$ = /*#__PURE__*/web.template(`<a>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<button class=github-CommitDetailView-moreButton>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<pre class=github-CommitDetailView-moreText>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class=github-CommitDetailView><div class="github-CommitDetailView-header native-key-bindings"tabindex=-1><div class=github-CommitDetailView-commit><h3 class=github-CommitDetailView-title></h3><div class=github-CommitDetailView-meta><span class=github-CommitDetailView-metaText> committed </span><div class=github-CommitDetailView-sha>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<span class="github-CommitDetailView-authors github-RecentCommit-authors">`),
  _tmpl$7 = /*#__PURE__*/web.template(`<img class="github-CommitDetailView-avatar github-RecentCommit-avatar">`);
function CommitDetailView(props) {
  let refRoot;
  let [multiFilePatchControllerProps] = solid.splitProps(props, ['repository', 'itemType', 'refEditor']);
  const emojifiedCommitSubject = () => {
    return lib_emoji.emojify(props.commit.getMessageSubject());
  };
  const humanizedTime = () => {
    return moment.moment(props.commit.getAuthorDate() * 1000).fromNow();
  };
  const coAuthorCount = () => props.commit.getCoAuthors().length;
  const authorInfo = () => {
    const commit = props.commit;
    switch (coAuthorCount()) {
      case 0:
        return commit.getAuthorName();
      case 1:
        return `${commit.getAuthorName()} and ${commit.getCoAuthors()[0].getFullName()}`;
      default:
        return `${commit.getAuthorName()} and ${coAuthorCount()} others`;
    }
  };
  const dotComLink = () => {
    const remote = props.currentRemote;
    if (!remote) return;
    const sha = props.commit.getSha();
    if (remote.isGithubRepo() && props.isCommitPushed) {
      let repoUrl = `https://github.com/${remote.getOwner()}/${remote.getRepo()}`;
      return (() => {
        var _el$ = _tmpl$();
        web.setAttribute(_el$, "href", `${repoUrl}/commit/${sha}`);
        web.setAttribute(_el$, "title", `open commit ${sha} on GitHub.com`);
        web.insert(_el$, sha);
        return _el$;
      })();
    } else {
      return (() => {
        var _el$2 = _tmpl$2();
        web.insert(_el$2, sha);
        return _el$2;
      })();
    }
  };
  const showMoreButton = () => {
    if (!props.messageCollapsible) return null;
    const buttonText = props.messageOpen ? 'Show Less' : 'Show More';
    return (() => {
      var _el$3 = _tmpl$3();
      web.addEventListener(_el$3, "click", props.toggleMessage);
      web.insert(_el$3, buttonText);
      return _el$3;
    })();
  };
  const commitMessageBody = () => {
    const collapsed = props.messageCollapsible && !props.messageOpen;
    let body = collapsed ? props.commit.abbreviatedBody() : props.commit.getMessageBody();
    return (() => {
      var _el$4 = _tmpl$4();
      web.insert(_el$4, body);
      return _el$4;
    })();
  };
  return (() => {
    var _el$5 = _tmpl$5(),
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.firstChild,
      _el$8 = _el$7.firstChild,
      _el$9 = _el$8.nextSibling,
      _el$0 = _el$9.firstChild,
      _el$1 = _el$0.firstChild,
      _el$10 = _el$0.nextSibling;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$5) : refRoot = _el$5;
    web.insert(_el$5, solid.createComponent(lib_atom_commands.default, {
      target: refRoot,
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('surface');
          },
          get callback() {
            return props.surfaceCommit;
          }
        });
      }
    }), _el$6);
    web.insert(_el$8, emojifiedCommitSubject);
    web.insert(_el$9, solid.createComponent(Authors, {
      get author() {
        return props.commit.getAuthor();
      },
      get coAuthors() {
        return props.commit.getCoAuthors();
      }
    }), _el$0);
    web.insert(_el$0, authorInfo, _el$1);
    web.insert(_el$0, humanizedTime, null);
    web.insert(_el$10, dotComLink);
    web.insert(_el$7, showMoreButton, null);
    web.insert(_el$7, commitMessageBody, null);
    web.insert(_el$5, solid.createComponent(lib_controllers_multiFilePatchController, solid.mergeProps({
      get multiFilePatch() {
        return props.commit.getMultiFileDiff();
      },
      get surface() {
        return props.surfaceCommit;
      }
    }, multiFilePatchControllerProps)), null);
    return _el$5;
  })();
}
function Authors(props) {
  let allAuthors = () => [props.author, ...props.coAuthors];
  return (() => {
    var _el$11 = _tmpl$6();
    web.insert(_el$11, solid.createComponent(solid.For, {
      get each() {
        return allAuthors();
      },
      children: author => (() => {
        var _el$12 = _tmpl$7();
        solid.createRenderEffect(_p$ => {
          var _v$ = `${author.getEmail()}’s avatar`,
            _v$2 = author.getEmail() ?? '',
            _v$3 = author.getAvatarUrl();
          _v$ !== _p$.e && web.setAttribute(_el$12, "alt", _p$.e = _v$);
          _v$2 !== _p$.t && web.setAttribute(_el$12, "title", _p$.t = _v$2);
          _v$3 !== _p$.a && web.setAttribute(_el$12, "src", _p$.a = _v$3);
          return _p$;
        }, {
          e: undefined,
          t: undefined,
          a: undefined
        });
        return _el$12;
      })()
    }));
    return _el$11;
  })();
}

module.exports = CommitDetailView;
