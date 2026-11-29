'use strict';

var atom = require('atom');
var path = require('path');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_gutter = require('../atom/gutter.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_pullRequestCheckout = require('../models/pull-request-checkout.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_items_reviewsItem = require('../items/reviews-item.js');
var lib_packageConfig = require('../package-config.js');
var lib_controllers_editorCommentDecorationsController = require('./editor-comment-decorations-controller.js');
require('../atom/atom-text-editor.js');
require('../../web.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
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
require('../atom/decoration.js');
require('../../index2.js');
require('../../marker.js');
require('../models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../models/patch/file.js');
require('./comment-gutter-decoration-controller.js');

function CommentDecorationsController(props) {
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  // Pulsar's set of open editors isn't reactive; re-read it when it changes.
  const openEditors = lib_hooks_useModelValue.useModelValue(() => workspace,
  // Every call to `getTextEditors` produces a new array, but that's fine;
  // the `<For>` loop will match editors by identity.
  ws => ws.getTextEditors(), (ws, cb) => {
    // There's no one callback that is called whenever the number of editors
    // changes (in either direction), but we can combine two.
    return new atom.CompositeDisposable(ws.onDidAddTextEditor(cb), ws.onDidDestroyPaneItem(cb));
  });
  // Only decorate if this pull request is what's checked out; otherwise the
  // local files aren't the version the comments were made on.
  const isCheckedOut = solid.createMemo(() => lib_models_pullRequestCheckout.isCheckedOutPullRequest(props.repoData.branches, props.repoData.remotes, props.pullRequest));
  const workdir = () => props.repoData.workingDirectoryPath;
  const threadsByPath = solid.createMemo(() => {
    const byPath = new Map();
    const dir = workdir();
    if (!dir) return byPath;
    for (const {
      thread,
      comments
    } of props.commentThreads) {
      const root = comments[0];
      if (!root || comments.every(comment => comment.isMinimized)) continue;
      const nativeRelPath = lib_helpers.toNativePathSep(root.path);
      lib_helpers.pushAtKey(byPath, path.join(workdir(), nativeRelPath), {
        threadID: thread.id,
        rootCommentID: root.id,
        rootComment: root,
        diffSide: thread.diffSide,
        nativeRelPath
      });
    }
    return byPath;
  });
  const editorsWithThreads = () => openEditors().filter(editor => {
    const editorPath = editor.getPath();
    return editorPath !== undefined && threadsByPath().has(editorPath);
  });
  const openReviewsTab = () => workspace.open(lib_items_reviewsItem.buildURI({
    host: props.endpoint.getHost(),
    owner: props.owner,
    repo: props.repo,
    number: props.pullRequest.number,
    workdir: props.repoData.workingDirectoryPath
  }), {
    searchAllPanes: true
  });
  return solid.createComponent(solid.Show, {
    get when() {
      return isCheckedOut();
    },
    get children() {
      return [solid.createComponent(lib_atom_commands.default, {
        target: "atom-workspace",
        get children() {
          return solid.createComponent(lib_atom_commands.Command, {
            get command() {
              return lib_packageConfig.commandName('open-reviews-tab');
            },
            callback: openReviewsTab
          });
        }
      }), solid.createComponent(solid.For, {
        get each() {
          return editorsWithThreads();
        },
        children: editor => [solid.createComponent(lib_atom_gutter, {
          editor: editor,
          name: lib_packageConfig.COMMENT_ICON_GUTTER,
          priority: 1,
          "class": "comment",
          type: "decorated"
        }), solid.createComponent(lib_controllers_editorCommentDecorationsController, {
          editor: editor,
          get endpoint() {
            return props.endpoint;
          },
          get owner() {
            return props.owner;
          },
          get repo() {
            return props.repo;
          },
          get number() {
            return props.pullRequest.number;
          },
          get workdir() {
            return props.repoData.workingDirectoryPath;
          },
          get threads() {
            return threadsByPath().get(editor.getPath());
          },
          get translations() {
            return props.commentTranslations.get(threadsByPath().get(editor.getPath())[0].nativeRelPath);
          }
        })]
      })];
    }
  });
}

module.exports = CommentDecorationsController;
