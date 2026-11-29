'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index2.js');
var moment = require('../../moment.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_emoji = require('../emoji.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_helpers = require('../../helpers.js');
var lib_packageConfig = require('../package-config.js');
var lib_views_timeAgo = require('./time-ago.js');
require('../../_commonjsHelpers.js');
require('atom');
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

var _tmpl$ = /*#__PURE__*/web.template(`<button class="btn github-RecentCommit-undoButton">Undo`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li><span class=github-RecentCommit-authors></span><span class=github-RecentCommit-message>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<img class=github-RecentCommit-avatar>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class=github-RecentCommits-message>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<ul class=github-RecentCommits-list>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div class=github-RecentCommits tabindex=-1>`);
/** The focus stop for the recent commits list. */
const RECENT_COMMIT = 'recent-commit';
function RecentCommitView(props) {
  let refRoot;
  const {
    clipboard
  } = lib_atomEnvironment.useAtom();
  solid.createEffect(wasSelected => {
    if (props.isSelected && !wasSelected) {
      // @ts-ignore Proprietary!
      refRoot.scrollIntoViewIfNeeded(false);
    }
    return props.isSelected;
  }, false);
  let classNames = () => index.cx('github-RecentCommit', {
    'most-recent': props.isMostRecent,
    'is-selected': props.isSelected
  });
  const undoLastCommit = event => {
    event.stopPropagation();
    props.undoLastCommit();
  };
  let coAuthors = () => props.commit.getCoAuthors();
  let authors = () => [props.commit.getAuthor(), ...coAuthors()];
  let authorMoment = () => moment.moment(props.commit.getAuthorDate() * 1000);
  const copyCommitSha = event => {
    event.stopPropagation();
    clipboard.write(props.commit.getSha() ?? '');
  };
  const copyCommitSubject = event => {
    event.stopPropagation();
    clipboard.write(props.commit.getMessageSubject() ?? '');
  };
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling;
    _el$.addEventListener("click", () => props.openCommit());
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.insert(_el$, solid.createComponent(lib_atom_commands.default, {
      target: refRoot,
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('copy-commit-sha');
          },
          callback: copyCommitSha
        }), solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('copy-commit-subject');
          },
          callback: copyCommitSubject
        })];
      }
    }), _el$2);
    web.insert(_el$2, solid.createComponent(solid.For, {
      get each() {
        return authors();
      },
      children: author => (() => {
        var _el$5 = _tmpl$3();
        solid.createRenderEffect(_p$ => {
          var _v$3 = author.getAvatarUrl(),
            _v$4 = author.getEmail() ?? undefined,
            _v$5 = `${author.getEmail()}’s avatar`;
          _v$3 !== _p$.e && web.setAttribute(_el$5, "src", _p$.e = _v$3);
          _v$4 !== _p$.t && web.setAttribute(_el$5, "title", _p$.t = _v$4);
          _v$5 !== _p$.a && web.setAttribute(_el$5, "alt", _p$.a = _v$5);
          return _p$;
        }, {
          e: undefined,
          t: undefined,
          a: undefined
        });
        return _el$5;
      })()
    }));
    web.insert(_el$3, () => lib_emoji.emojify(props.commit.getMessageSubject()));
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.isMostRecent;
      },
      get children() {
        var _el$4 = _tmpl$();
        _el$4.addEventListener("click", undoLastCommit);
        return _el$4;
      }
    }), null);
    web.insert(_el$, solid.createComponent(lib_views_timeAgo, {
      "class": "github-RecentCommit-time",
      type: "time",
      displayStyle: "short",
      get time() {
        return authorMoment();
      },
      get title() {
        return authorMoment().format('MMM Do, YYYY');
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = classNames(),
        _v$2 = lib_emoji.emojify(props.commit.getFullMessage());
      _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$3, "title", _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
}
function RecentCommitsView(props) {
  let refRoot;
  const openSelectedCommit = () => {
    return props.openCommit({
      sha: props.selectedCommitSha,
      preserveFocus: false
    });
  };
  const openCommit = commit => {
    props.openCommit({
      sha: commit.getSha(),
      preserveFocus: true
    });
  };
  return (() => {
    var _el$6 = _tmpl$6();
    var _ref$2 = lib_helpers.mergeRefs(el => refRoot = el, lib_focusableGroup.focusStop(RECENT_COMMIT, {
      focus: element => {
        element.focus();
        props.onFocusEntered?.();
      }
    }));
    typeof _ref$2 === "function" && web.use(_ref$2, _el$6);
    web.insert(_el$6, solid.createComponent(lib_atom_commands.default, {
      target: refRoot,
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "core:move-down",
          get callback() {
            return props.selectNextCommit;
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "core:move-up",
          get callback() {
            return props.selectPreviousCommit;
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('dive');
          },
          callback: openSelectedCommit
        })];
      }
    }), null);
    web.insert(_el$6, solid.createComponent(solid.Switch, {
      get children() {
        return [solid.createComponent(solid.Match, {
          get when() {
            return props.commits.length === 0;
          },
          get children() {
            var _el$7 = _tmpl$4();
            web.insert(_el$7, () => props.isLoading ? 'Recent commits' : 'Make your first commit');
            return _el$7;
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.commits.length > 0;
          },
          get children() {
            var _el$8 = _tmpl$5();
            web.insert(_el$8, solid.createComponent(solid.For, {
              get each() {
                return props.commits;
              },
              children: (commit, i) => solid.createComponent(RecentCommitView, {
                get isMostRecent() {
                  return i() === 0;
                },
                commit: commit,
                get undoLastCommit() {
                  return props.undoLastCommit;
                },
                openCommit: () => openCommit(commit),
                get isSelected() {
                  return props.selectedCommitSha === commit.getSha();
                }
              })
            }));
            return _el$8;
          }
        })];
      }
    }), null);
    return _el$6;
  })();
}

exports.RECENT_COMMIT = RECENT_COMMIT;
exports.default = RecentCommitsView;
