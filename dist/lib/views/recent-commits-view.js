'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index4.js');
var moment = require('../../moment.js');
var index$1 = require('../../index6.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_views_timeAgo = require('./time-ago.js');
require('../../_commonjsHelpers.js');
require('atom');

var _tmpl$ = /*#__PURE__*/web.template(`<button class="btn github-RecentCommit-undoButton">Undo`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li><span class=github-RecentCommit-authors></span><span class=github-RecentCommit-message>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<img class=github-RecentCommit-avatar>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class=github-RecentCommits-message>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<ul class=github-RecentCommits-list>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div class=github-RecentCommits tabindex=-1>`);
const {
  emojify
} = index$1.Emoji;
const focus = {
  states: {
    RECENT_COMMIT: Symbol('recent_commit')
  }
};
function RecentCommitView(props) {
  let refRoot;
  // const setFocus = (focus) => {
  //   if (focus === focus.RECENT_COMMIT) {
  //     return refRoot;
  //   }
  //   return false;
  // };
  //
  // const getFocus = (element) => {
  //   if (!refRoot) return false;
  //   return refRoot.contains(element) ?
  //     focus.states.RECENT_COMMIT :
  //     false;
  // };
  //
  // const advanceFocusFrom = (currentFocus) => {
  //   if (currentFocus === focus.states.RECENT_COMMIT) {
  //     return focus.states.RECENT_COMMIT;
  //   }
  //   return null;
  // };
  //
  // const retreatFocusFrom = (currentFocus) => {
  //   if (currentFocus === focus.RECENT_COMMIT) {
  //     return commitViewFocus.lastFocus;
  //   }
  //   return null;
  // };
  //
  // let focusManager = new FocusManager(refRoot);
  // focusManager.setOverrides({
  //   setFocus,
  //   getFocus,
  //   advanceFocusFrom,
  //   retreatFocusFrom
  // });
  solid.createEffect(wasSelected => {
    if (props.isSelected && !wasSelected) {
      // @ts-ignore Proprietary!
      refRoot.scrollIntoViewIfNeeded(false);
    }
    return props.isSelected;
  }, false);
  let classNames = index.classnames('github-RecentCommit', {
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
    props.clipboard.write(props.commit.getSha() ?? '');
  };
  const copyCommitSubject = event => {
    event.stopPropagation();
    props.clipboard.write(props.commit.getMessageSubject() ?? '');
  };
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling;
    _el$.$$click = props.openCommit;
    _el$.$$clickData = props.commit;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.className(_el$, classNames);
    web.insert(_el$, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: refRoot,
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:copy-commit-sha",
          callback: copyCommitSha
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:copy-commit-subject",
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
          var _v$ = author.getAvatarUrl(),
            _v$2 = author.getEmail() ?? undefined,
            _v$3 = `${author.getEmail()}’s avatar`;
          _v$ !== _p$.e && web.setAttribute(_el$5, "src", _p$.e = _v$);
          _v$2 !== _p$.t && web.setAttribute(_el$5, "title", _p$.t = _v$2);
          _v$3 !== _p$.a && web.setAttribute(_el$5, "alt", _p$.a = _v$3);
          return _p$;
        }, {
          e: undefined,
          t: undefined,
          a: undefined
        });
        return _el$5;
      })()
    }));
    web.insert(_el$3, () => emojify(props.commit.getMessageSubject()));
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.isMostRecent;
      },
      get children() {
        var _el$4 = _tmpl$();
        _el$4.$$click = undoLastCommit;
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
    solid.createRenderEffect(() => web.setAttribute(_el$3, "title", emojify(props.commit.getFullMessage())));
    return _el$;
  })();
}
function RecentCommitsView(props) {
  let refRoot;
  // const setFocus = (focus) => {
  //   if (focus === RecentCommitsView.focus.RECENT_COMMIT) {
  //     refRoot?.focus();
  //     return true;
  //   }
  //   return false;
  // };
  //
  // const getFocus = (element) => {
  //   if (refRoot?.contains(element) ?? false) {
  //     return RecentCommitsView.focus.RECENT_COMMIT;
  //   }
  //   return null;
  // };
  //
  // const advanceFocusFrom = (focus) => {
  //   if (focus === RecentCommitsView.focus.RECENT_COMMIT) {
  //     return Promise.resolve(focus);
  //   }
  //
  //   return Promise.resolve(null);
  // };
  //
  // const retreatFocusFrom = (focus) => {
  //   if (focus === RecentCommitsView.focus.RECENT_COMMIT) {
  //     return Promise.resolve(CommitView.lastFocus);
  //   }
  //   return Promise.resolve(null);
  // };
  const openSelectedCommit = () => {
    return props.openCommit({
      sha: props.selectedCommitSha,
      preserveFocus: false
    });
  };
  const openCommit = commit => {
    console.log('[RecentCommitsView] openCommit:', commit.getSha());
    props.openCommit({
      sha: commit.getSha(),
      preserveFocus: true
    });
  };
  return (() => {
    var _el$6 = _tmpl$6();
    var _ref$2 = refRoot;
    typeof _ref$2 === "function" ? web.use(_ref$2, _el$6) : refRoot = _el$6;
    web.insert(_el$6, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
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
          command: "github-solidjs:dive",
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
                get commands() {
                  return props.commands;
                },
                get clipboard() {
                  return props.clipboard;
                },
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
RecentCommitsView.focus = {
  RECENT_COMMIT: Symbol('recent_commit')
};
RecentCommitsView.firstFocus = RecentCommitsView.focus.RECENT_COMMIT;
RecentCommitsView.lastFocus = RecentCommitsView.focus.RECENT_COMMIT;
web.delegateEvents(["click"]);

exports.default = RecentCommitsView;
exports.focus = focus;
