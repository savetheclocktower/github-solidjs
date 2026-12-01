'use strict';

var web = require('../../web.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atom_button = require('../atom/button.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_helpers = require('../../helpers.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('atom');
require('../../index.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-FilePatchHeaderView-basename>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span><span class=github-FilePatchHeaderView-basename>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span> <span>→</span> `),
  _tmpl$4 = /*#__PURE__*/web.template(`<button class=github-FilePatchView-collapseButton>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<span> Changes for `),
  _tmpl$6 = /*#__PURE__*/web.template(`<header class=github-FilePatchView-header><span class=github-FilePatchView-title>`);
function Path(props) {
  let dirname = () => path.dirname(props.filePath);
  let basename = () => path.basename(props.filePath);
  let isDot = () => dirname() === '.';
  return [solid.createComponent(solid.Show, {
    get when() {
      return isDot();
    },
    get children() {
      var _el$ = _tmpl$();
      web.insert(_el$, basename);
      return _el$;
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return !isDot();
    },
    get children() {
      var _el$2 = _tmpl$2(),
        _el$3 = _el$2.firstChild;
      web.insert(_el$2, dirname, _el$3);
      web.insert(_el$2, () => path.sep, _el$3);
      web.insert(_el$3, basename);
      return _el$2;
    }
  })];
}
function DisplayPath(props) {
  let hasTwoPaths = () => props.newPath && props.newPath !== props.relPath;
  return [solid.createComponent(solid.Show, {
    get when() {
      return hasTwoPaths();
    },
    get children() {
      var _el$4 = _tmpl$3(),
        _el$5 = _el$4.firstChild,
        _el$6 = _el$5.nextSibling;
        _el$6.nextSibling;
      web.insert(_el$4, solid.createComponent(Path, {
        get filePath() {
          return props.relPath;
        }
      }), _el$5);
      web.insert(_el$4, solid.createComponent(Path, {
        get filePath() {
          return props.newPath;
        }
      }), null);
      return _el$4;
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return !hasTwoPaths();
    },
    get children() {
      return solid.createComponent(Path, {
        get filePath() {
          return props.relPath;
        }
      });
    }
  })];
}
function FilePatchHeaderView(props) {
  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };
  const isChangedFileItem = () => props.itemType === 'ChangedFileItem';
  const hasUnstagedChangedFileItem = () => {
    return props.itemType === 'ChangedFileItem' && props.stagingStatus === 'unstaged';
  };
  const togglePatchCollapse = () => {
    if (props.isCollapsed) {
      props.triggerExpand();
    } else {
      props.triggerCollapse();
    }
  };
  return (() => {
    var _el$8 = _tmpl$6(),
      _el$0 = _el$8.firstChild;
    web.insert(_el$8, solid.createComponent(solid.Show, {
      get when() {
        return !isChangedFileItem();
      },
      get children() {
        var _el$9 = _tmpl$4();
        _el$9.addEventListener("click", togglePatchCollapse);
        web.insert(_el$9, solid.createComponent(lib_atom_octicon, {
          "class": "github-FilePatchView-collapseButtonIcon",
          get icon() {
            return props.isCollapsed ? 'chevron-right' : 'chevron-down';
          }
        }));
        return _el$9;
      }
    }), _el$0);
    web.insert(_el$0, solid.createComponent(solid.Show, {
      get when() {
        return isChangedFileItem();
      },
      get children() {
        var _el$1 = _tmpl$5(),
          _el$10 = _el$1.firstChild;
        web.insert(_el$1, () => lib_helpers.titleize(props.stagingStatus), _el$10);
        web.insert(_el$1, solid.createComponent(DisplayPath, {
          get relPath() {
            return props.relPath;
          },
          get newPath() {
            return props.newPath;
          }
        }), null);
        return _el$1;
      }
    }), null);
    web.insert(_el$0, solid.createComponent(solid.Show, {
      get when() {
        return !isChangedFileItem();
      },
      get children() {
        return solid.createComponent(DisplayPath, {
          get relPath() {
            return props.relPath;
          },
          get newPath() {
            return props.newPath;
          }
        });
      }
    }), null);
    web.insert(_el$8, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        return solid.createComponent(lib_atom_button.ButtonGroup, {
          get children() {
            return [solid.createComponent(solid.Show, {
              get when() {
                return web.memo(() => !!hasUnstagedChangedFileItem())() && props.hasUndoHistory;
              },
              get children() {
                return solid.createComponent(lib_atom_button.default, {
                  icon: "history",
                  get onClick() {
                    return props.undoLastDiscard;
                  },
                  children: "Undo Discard"
                });
              }
            }), solid.createComponent(solid.Show, {
              get when() {
                return props.isPartiallyStaged;
              },
              get children() {
                return solid.createComponent(lib_atom_button.default, {
                  get icon() {
                    return props.stagingStatus === 'unstaged' ? 'tasklist' : 'list-unordered';
                  },
                  get onClick() {
                    return props.diveIntoMirrorPatch;
                  },
                  get children() {
                    return props.stagingStatus === 'unstaged' ? 'View Staged' : 'View Unstaged';
                  }
                });
              }
            }), solid.createComponent(lib_atom_button.default, {
              "class": "github-FilePatchHeaderView-jumpToFileButton",
              icon: "code",
              get ["on:click"]() {
                return props.openFile;
              },
              get children() {
                return lib_helpers.pluralizeWord(props.hasMultipleFileSelections ? 0 : 1, 'Jump To File', 'Jump To Files');
              }
            }), solid.createComponent(lib_atom_button.default, {
              get icon() {
                return props.stagingStatus === 'unstaged' ? 'move-down' : 'move-up';
              },
              get onClick() {
                return props.toggleFile;
              },
              get children() {
                return props.stagingStatus === 'unstaged' ? 'Stage File' : 'Unstage File';
              }
            })];
          }
        });
      }
    }), null);
    return _el$8;
  })();
}

module.exports = FilePatchHeaderView;
