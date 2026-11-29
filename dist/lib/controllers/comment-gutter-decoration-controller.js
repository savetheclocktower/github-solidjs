'use strict';

var web = require('../../web.js');
var atom = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_decoration = require('../atom/decoration.js');
var lib_atom_markerLayer = require('../../marker.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_items_reviewsItem = require('../items/reviews-item.js');
var lib_packageConfig = require('../package-config.js');
require('../../_commonjsHelpers.js');
require('../atom/atom-text-editor.js');
require('../../helpers.js');
require('../../index.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button class="icon icon-comment">`);
function CommentGutterDecorationController(rawProps) {
  let props = solid.mergeProps({
    extraClasses: []
  }, rawProps);
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  let range = () => atom.Range.fromObject([[props.commentRow, 0], [props.commentRow, Infinity]]);
  const openReviewThread = async threadId => {
    const uri = lib_items_reviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.owner,
      repo: props.repo,
      number: String(props.number),
      workdir: props.workdir
    });
    const item = await workspace.open(uri, {
      searchAllPanes: true
    });
    if (item instanceof lib_items_reviewsItem) item.jumpToThread(threadId);
  };
  const decorationClasses = () => index.cx('github-editorCommentGutterIcon', props.extraClasses);
  return solid.createComponent(lib_atom_markerLayer.Marker, {
    get editor() {
      return props.editor;
    },
    exclusive: true,
    invalidate: "surround",
    get bufferRange() {
      return range();
    },
    get children() {
      return solid.createComponent(lib_atom_decoration, {
        get editor() {
          return props.editor;
        },
        type: "gutter",
        gutterName: lib_packageConfig.COMMENT_ICON_GUTTER,
        get ["class"]() {
          return decorationClasses();
        },
        get children() {
          var _el$ = _tmpl$();
          _el$.addEventListener("click", () => openReviewThread(props.threadId));
          return _el$;
        }
      });
    }
  });
}

module.exports = CommentGutterDecorationController;
