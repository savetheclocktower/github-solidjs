'use strict';

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_atom_decoration = require('../atom/decoration.js');
var lib_atom_markerLayer = require('../../marker.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_commentPosition = require('../models/comment-position.js');
var lib_items_reviewsItem = require('../items/reviews-item.js');
var lib_controllers_commentGutterDecorationController = require('./comment-gutter-decoration-controller.js');
require('../../index2.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../models/patch/file.js');

var _tmpl$ = /*#__PURE__*/web.template(`<p>This file has review comments, but its patch is too large to load.`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p>Review comments may still be viewed in <button class=btn>the Reviews tab</button>.`);
/** Highlights and gutter icons for one editor's review comments. */
function EditorCommentDecorationsController(props) {
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  const openReviewThread = async threadId => {
    const item = await workspace.open(lib_items_reviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.owner,
      repo: props.repo,
      number: props.number,
      workdir: props.workdir
    }), {
      searchAllPanes: true
    });
    if (item instanceof lib_items_reviewsItem) item.jumpToThread(threadId);
  };
  return solid.createComponent(solid.Show, {
    get when() {
      return props.translations;
    },
    children: translations => solid.createComponent(solid.Show, {
      get when() {
        return !translations().removed;
      },
      get fallback() {
        return (// The patch was too large to build, so nothing can be placed.
          solid.createComponent(lib_atom_markerLayer.Marker, {
            get editor() {
              return props.editor;
            },
            exclusive: true,
            invalidate: "surround",
            get bufferRange() {
              return atom.Range.fromObject([[0, 0], [0, 0]]);
            },
            get children() {
              return solid.createComponent(lib_atom_decoration, {
                type: "block",
                "class": "github-EditorComment-omitted",
                get children() {
                  return [_tmpl$(), (() => {
                    var _el$2 = _tmpl$2(),
                      _el$3 = _el$2.firstChild,
                      _el$5 = _el$3.nextSibling;
                    _el$5.addEventListener("click", () => openReviewThread(props.threads[0].threadID));
                    return _el$2;
                  })()];
                }
              });
            }
          })
        );
      },
      get children() {
        return solid.createComponent(solid.For, {
          get each() {
            return props.threads;
          },
          children: thread => {
            // Read once: the marker then follows the user's edits, rather
            // than jumping back if the translations are recomputed.
            const line = lib_models_commentPosition.localLineForComment(thread.rootComment, thread.diffSide, translations(), {
              applyLocalChanges: true
            });
            if (line === null) return null;
            const row = line - 1;
            return [solid.createComponent(lib_atom_markerLayer.Marker, {
              get editor() {
                return props.editor;
              },
              exclusive: true,
              invalidate: "surround",
              get bufferRange() {
                return atom.Range.fromObject([[row, 0], [row, Infinity]]);
              },
              get children() {
                return solid.createComponent(lib_atom_decoration, {
                  type: "line",
                  "class": "github-editorCommentHighlight",
                  omitEmptyLastRow: false
                });
              }
            }), solid.createComponent(lib_controllers_commentGutterDecorationController, {
              get editor() {
                return props.editor;
              },
              commentRow: row,
              get threadId() {
                return thread.threadID;
              },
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
                return props.number;
              },
              get workdir() {
                return props.workdir;
              }
            })];
          }
        });
      }
    })
  });
}

module.exports = EditorCommentDecorationsController;
