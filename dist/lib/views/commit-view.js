'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_ui_select = require('../atom/ui/select.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_author = require('../models/author.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_packageConfig = require('../package-config.js');
var lib_views_coAuthorForm = require('./co-author-form.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<span>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<svg viewBox="0 0 12 7"xmlns=http://www.w3.org/2000/svg><title>Add or remove co-authors</title><path d="M9.875 2.125H12v1.75H9.875V6h-1.75V3.875H6v-1.75h2.125V0h1.75v2.125zM6 6.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5V6c0-1.316 2-2 2-2s.114-.204 0-.5c-.42-.31-.472-.795-.5-2C1.587.293 2.434 0 3 0s1.413.293 1.5 1.5c-.028 1.205-.08 1.69-.5 2-.114.295 0 .5 0 .5s2 .684 2 2v.5z">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<svg width=16 height=16 viewBox="0 0 16 16"xmlns=http://www.w3.org/2000/svg><path fill-rule=evenodd>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<svg width=16 height=16 viewBox="0 0 16 16"xmlns=http://www.w3.org/2000/svg><g fill-rule=evenodd><path></path><path fill-rule=nonzero>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div class=github-CommitView-coAuthorEditorWrapper>`),
  _tmpl$7 = /*#__PURE__*/web.template(`<button type=button class="btn github-CommitView-button github-CommitView-abortMerge is-secondary">Abort Merge`),
  _tmpl$8 = /*#__PURE__*/web.template(`<div class=github-CommitView><div class=github-CommitView-buttonWrapper><button class="github-CommitView-commitPreview github-CommitView-button btn"></button></div><div><button></button><button class="github-CommitView-hardwrap hard-wrap-icons"></button><button class="github-CommitView-expandButton icon icon-screen-full"></button></div><footer class=github-CommitView-bar><button class="github-CommitView-button github-CommitView-commit btn btn-primary native-key-bindings"></button><div>`);
const TOOLTIP_DELAY = 200;
// Focus stops within the commit view. Their order is determined by the DOM.
const COMMIT_PREVIEW_BUTTON = 'commit-preview-button';
const COMMIT_EDITOR = 'commit-editor';
const COAUTHOR_INPUT = 'coauthor-input';
const ABORT_MERGE_BUTTON = 'abort-merge-button';
const COMMIT_BUTTON = 'commit-button';
function CoAuthorListItemField(props) {
  return solid.createComponent(solid.Show, {
    get when() {
      return web.memo(() => !!props.value)() && props.value.length > 0;
    },
    get children() {
      var _el$ = _tmpl$();
      web.insert(_el$, () => props.value);
      solid.createRenderEffect(() => web.className(_el$, `github-CommitView-coAuthorEditor-${props.fieldName}`));
      return _el$;
    }
  });
}
function CoAuthorValue(props) {
  let fullName = props.author.getFullName();
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return (() => {
        var _el$4 = _tmpl$();
        web.insert(_el$4, () => props.author.getEmail());
        return _el$4;
      })();
    },
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return fullName && fullName.length > 0;
        },
        get children() {
          var _el$2 = _tmpl$();
          web.insert(_el$2, fullName);
          return _el$2;
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return props.author.hasLogin();
        },
        get children() {
          var _el$3 = _tmpl$();
          web.insert(_el$3, () => props.author.getLogin());
          return _el$3;
        }
      })];
    }
  });
}
function CoAuthorToggleIcon(props) {
  const classNames = index.cx('github-CommitView-coAuthorToggleIcon', {
    focused: props.focused
  });
  return (() => {
    var _el$5 = _tmpl$2(),
      _el$6 = _el$5.firstChild;
      _el$6.nextSibling;
    web.setAttribute(_el$5, "class", classNames);
    return _el$5;
  })();
}
function HardWrapIcon(props) {
  const svgPaths = {
    hardWrapEnabled: {
      path1: 'M7.058 10.2h-.975v2.4L2 9l4.083-3.6v2.4h.97l1.202 1.203L7.058 10.2zm2.525-4.865V4.2h2.334v1.14l-1.164 1.165-1.17-1.17z',
      path2: 'M7.842 6.94l2.063 2.063-2.122 2.12.908.91 2.123-2.123 1.98 1.98.85-.848L11.58 8.98l2.12-2.123-.824-.825-2.122 2.12-2.062-2.06z'
    },
    hardWrapDisabled: {
      path1: 'M11.917 8.4c0 .99-.788 1.8-1.75 1.8H6.083v2.4L2 9l4.083-3.6v2.4h3.5V4.2h2.334v4.2z'
    }
  };
  let classNames = index.cx('icon', {
    hardwrap: props.hardWrap,
    'icon-hardwrap-enabled': props.hardWrap,
    'no-hardwrap': !props.hardWrap,
    'icon-hardwrap-disabled': !props.hardWrap,
    hidden: props.notApplicable || !props.hardWrap
  });
  return solid.createComponent(solid.Show, {
    get when() {
      return !props.notApplicable;
    },
    get children() {
      var _el$8 = _tmpl$5();
      web.className(_el$8, classNames);
      web.insert(_el$8, solid.createComponent(solid.Show, {
        get when() {
          return props.hardWrap;
        },
        get children() {
          var _el$9 = _tmpl$3(),
            _el$0 = _el$9.firstChild;
          solid.createRenderEffect(() => web.setAttribute(_el$0, "d", svgPaths.hardWrapDisabled.path1));
          return _el$9;
        }
      }), null);
      web.insert(_el$8, solid.createComponent(solid.Show, {
        get when() {
          return !props.hardWrap;
        },
        get children() {
          var _el$1 = _tmpl$4(),
            _el$10 = _el$1.firstChild,
            _el$11 = _el$10.firstChild,
            _el$12 = _el$11.nextSibling;
          solid.createRenderEffect(_p$ => {
            var _v$ = svgPaths.hardWrapEnabled.path1,
              _v$2 = svgPaths.hardWrapEnabled.path2;
            _v$ !== _p$.e && web.setAttribute(_el$11, "d", _p$.e = _v$);
            _v$2 !== _p$.t && web.setAttribute(_el$12, "d", _p$.t = _v$2);
            return _p$;
          }, {
            e: undefined,
            t: undefined
          });
          return _el$1;
        }
      }), null);
      return _el$8;
    }
  });
}
function CommitView(props) {
  const [key, setKey] = solid.createSignal(0);
  const [showWorking, setShowWorking] = solid.createSignal(false);
  const [showCoAuthorInput, setShowCoAuthorInput] = solid.createSignal(false);
  const [showCoAuthorForm, setShowCoAuthorForm] = solid.createSignal(false);
  const [coAuthorInput, setCoAuthorInput] = solid.createSignal('');
  const {
    config,
    tooltips,
    workspace
  } = lib_atomEnvironment.useAtom();
  let refRoot;
  const forceUpdate = () => setKey(prev => prev + 1);
  const didMoveCursor = () => forceUpdate();
  let timeoutHandle = null;
  const scheduleShowWorking = isCommitting => {
    if (isCommitting) {
      if (!showWorking() && timeoutHandle === null) {
        timeoutHandle = setTimeout(() => {
          timeoutHandle = null;
          setShowWorking(true);
        }, 1000);
      }
    } else {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
      }
      timeoutHandle = null;
      setShowWorking(false);
    }
  };
  solid.createEffect(() => scheduleShowWorking(props.isCommitting));
  const [refEditor, setRefEditor] = solid.createSignal();
  const isCursorOnFirstRow = lib_hooks_useModelValue.useModelValue(refEditor, editor => editor.getCursorBufferPosition().row === 0, (editor, callback) => editor.onDidChangeCursorPosition(callback), false);
  const charactersOnFirstRow = lib_hooks_useModelValue.useModelValue(refEditor, editor => editor.lineTextForBufferRow(0).length, (editor, callback) => editor.onDidChange(callback), 0);
  const autoWrap = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('automaticCommitMessageWrapping'));
  // A reactive mirror of the message buffer's text, so that derived values
  // (like whether the commit button is enabled) update as the user types.
  const commitMessageText = lib_hooks_useModelValue.useModelValue(() => props.messageBuffer, buffer => buffer.getText(), (buffer, callback) => buffer.onDidChange(callback));
  const remainingCharacters = solid.createMemo(() => {
    return props.maximumCharacterLimit - charactersOnFirstRow();
  });
  const remainingCharactersLabel = solid.createMemo(() => {
    if (!isCursorOnFirstRow()) return '∞';
    return String(remainingCharacters());
  });
  const remainingCharactersClassName = solid.createMemo(() => {
    if (remainingCharactersLabel() === '∞') return '';
    if (remainingCharacters() < 0) return 'is-error';
    if (remainingCharacters() < props.maximumCharacterLimit / 4) {
      return 'is-warning';
    }
    return '';
  });
  // TODO
  // const scheduleShowWorking = () => {
  //   if (props.isCommitting) {
  //     if (!showWorking())
  //   }
  // }
  const isValidMessage = () => commitMessageText().replace(/^#.*$/gm, '').trim().length !== 0;
  const isSingleLineMessage = () => props.messageBuffer.getText().split(lib_helpers.LINE_ENDING_REGEX).length === 1;
  solid.createMemo(() => {
    return !props.isCommitting && !props.mergeConflictsExist && props.lastCommit?.isPresent() && (props.deactivateCommitBox || true);
  });
  const commitIsEnabledIfNotAmending = solid.createMemo(() => {
    return !props.isCommitting && props.stagedChangesExist && !props.mergeConflictsExist && props.lastCommit?.isPresent() && (props.deactivateCommitBox || isValidMessage());
  });
  // const commitIsEnabled = (amend) => {
  //   return !props.isCommitting &&
  //     (amend || props.stagedChangesExist) &&
  //     !props.mergeConflictsExist &&
  //     props.lastCommit.isPresent() &&
  //     (props.deactivateCommitBox || (amend || isValidMessage()));
  // };
  const commitButtonText = solid.createMemo(() => {
    if (showWorking()) {
      return 'Working...';
    } else if (props.currentBranch.isDetached()) {
      return 'Create detached commit';
    } else if (props.currentBranch.isPresent()) {
      return `Commit to ${props.currentBranch.getName()}`;
    } else {
      return 'Commit';
    }
  });
  const toggleExpandedCommitMessageEditor = () => {
    return props.toggleExpandedCommitMessageEditor(props.messageBuffer.getText());
  };
  const abortMerge = () => props.abortMerge();
  const matchAuthors = (authors, filterText, selectedAuthors) => {
    let matchedAuthors = authors.filter(author => {
      let isAlreadySelected = selectedAuthors && selectedAuthors.find(selected => selected.isEqual(author));
      let matchesFilter = [author.getLogin(), author.getFullName(), author.getEmail()].some(field => field && field.toLowerCase().includes(filterText.toLowerCase()));
      return !isAlreadySelected && matchesFilter;
    });
    matchedAuthors.push(lib_models_author.default.createNew('Add new author', filterText));
    return matchedAuthors;
  };
  const handleSelectedCoAuthorsChanged = selectedCoAuthors => {
    let newAuthor = selectedCoAuthors.find(author => author.isNew());
    if (newAuthor) {
      setCoAuthorInput(newAuthor.getFullName());
      setShowCoAuthorForm(true);
      return;
    }
    // The picker reports its initial value when it mounts; that isn't a
    // change.
    let current = props.selectedCoAuthors ?? [];
    let unchanged = selectedCoAuthors.length === current.length && selectedCoAuthors.every((author, i) => author.isEqual(current[i]));
    if (!unchanged) props.updateSelectedCoAuthors?.(selectedCoAuthors);
  };
  // The picker keeps its own selection, starting from `selectedCoAuthors`.
  // Bumping this remounts it, so that after the new-author form closes it
  // drops the "Add new author" placeholder and shows the parent's selection.
  let [pickerVersion, setPickerVersion] = solid.createSignal(0);
  const coAuthorOptions = inputValue => matchAuthors(props.mentionableUsers, inputValue, props.selectedCoAuthors ?? []);
  const formatCoAuthor = (author, type) => type === 'value' ? solid.createComponent(CoAuthorValue, {
    author: author
  }) : (() => {
    var _el$13 = _tmpl$5();
    web.insert(_el$13, solid.createComponent(CoAuthorListItemField, {
      fieldName: "name",
      get value() {
        return author.getFullName();
      }
    }), null);
    web.insert(_el$13, solid.createComponent(solid.Show, {
      get when() {
        return author.hasLogin();
      },
      get children() {
        return solid.createComponent(CoAuthorListItemField, {
          fieldName: "login",
          get value() {
            return '@' + author.getLogin();
          }
        });
      }
    }), null);
    web.insert(_el$13, solid.createComponent(CoAuthorListItemField, {
      fieldName: "email",
      get value() {
        return author.getEmail();
      }
    }), null);
    solid.createRenderEffect(() => web.className(_el$13, index.cx('github-CommitView-coAuthorEditor-selectListItem', {
      'new-author': author.isNew()
    })));
    return _el$13;
  })();
  const submitNewCoAuthor = newAuthor => {
    props.updateSelectedCoAuthors?.(props.selectedCoAuthors ?? [], newAuthor);
    setShowCoAuthorForm(false);
    setPickerVersion(v => v + 1);
  };
  const cancelNewCoAuthor = () => {
    setShowCoAuthorForm(false);
    setPickerVersion(v => v + 1);
  };
  let refCoAuthorSelect;
  let refCoAuthorForm;
  let coAuthorToggleButtonRef;
  let hardWrapToggleButtonRef;
  let expandToggleButtonRef;
  let commitButtonRef;
  const [_refEditorElement, setRefEditorElement] = solid.createSignal();
  // FOCUS MANAGEMENT
  // ================
  const focusGroup = solid.useContext(lib_focusableGroup.FocusableGroupContext);
  const focusEditor = element => {
    element.focus();
    // A commit message template is likely present. Put the cursor at the
    // beginning rather than the end.
    if (props.messageBuffer.getText().length > 0 && !isValidMessage()) {
      refEditor()?.setCursorBufferPosition([0, 0]);
    }
  };
  // const [textEditorAttached, setTextEditorAttached] = createSignal(false);
  // const onDidAttachTextEditor = () => {
  //   setTextEditorAttached(true);
  // };
  const commitViewEditorClassNames = () => index.cx('github-CommitView-editor', {
    'is-expanded': props.deactivateCommitBox
  });
  const coAuthorToggleButtonClassNames = () => index.cx('github-CommitView-coAuthorToggle', {
    focused: showCoAuthorInput()
  });
  const remainingCharactersClassNames = () => index.cx('github-CommitView-remaining-characters', remainingCharactersClassName());
  const toggleHardWrap = () => {
    const currentSetting = config.get(lib_packageConfig.configKey('automaticCommitMessageWrapping'));
    config.set(lib_packageConfig.configKey('automaticCommitMessageWrapping'), !currentSetting);
  };
  const commitIsEnabled = (amend = false) => {
    return !props.isCommitting && (amend || props.stagedChangesExist) && !props.mergeConflictsExist && props.lastCommit.isPresent() && (props.deactivateCommitBox || amend || isValidMessage());
  };
  const commit = async (_event = null, amend = false) => {
    if ((await props.prepareToCommit()) && commitIsEnabled(amend)) {
      try {
        await props.commit(props.messageBuffer.getText(), props.selectedCoAuthors ?? [], {
          amend
        });
      } catch (e) {
        // Do nothing - error was taken care of in pipeline manager.
        if (!atom.isReleasedVersion()) {
          throw e;
        }
      }
    } else {
      void focusGroup?.focus(COMMIT_EDITOR);
    }
  };
  const amendLastCommit = () => commit(null, true);
  const toggleCoAuthorInput = () => {
    setShowCoAuthorInput(prev => !prev);
    if (showCoAuthorInput()) {
      refCoAuthorSelect?.focus();
    } else {
      props.updateSelectedCoAuthors?.([]);
    }
  };
  const modKey = process.platform === 'darwin' ? 'Cmd' : 'Ctrl';
  return (() => {
    var _el$14 = _tmpl$8(),
      _el$15 = _el$14.firstChild,
      _el$16 = _el$15.firstChild,
      _el$17 = _el$15.nextSibling,
      _el$18 = _el$17.firstChild,
      _el$19 = _el$18.nextSibling,
      _el$20 = _el$19.nextSibling,
      _el$22 = _el$17.nextSibling,
      _el$24 = _el$22.firstChild,
      _el$25 = _el$24.nextSibling;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$14) : refRoot = _el$14;
    web.insert(_el$14, solid.createComponent(lib_atom_commands.default, {
      target: "atom-workspace",
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('commit');
          },
          callback: () => commit()
        }), solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('amend-last-commit');
          },
          callback: amendLastCommit
        }), solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('toggle-expanded-commit-message-editor');
          },
          callback: toggleExpandedCommitMessageEditor
        })];
      }
    }), _el$15);
    web.insert(_el$14, solid.createComponent(lib_atom_commands.default, {
      target: ".github-CommitView-commitPreview",
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          get command() {
            return lib_packageConfig.commandName('dive');
          },
          get callback() {
            return props.activateCommitPreview;
          }
        });
      }
    }), _el$15);
    _el$16.addEventListener("click", () => props.toggleCommitPreview());
    var _ref$2 = lib_helpers.mergeRefs(el => el, lib_focusableGroup.focusStop(COMMIT_PREVIEW_BUTTON));
    typeof _ref$2 === "function" && web.use(_ref$2, _el$16);
    web.insert(_el$16, () => props.commitPreviewActive ? 'Hide All Staged Changes' : 'See All Staged Changes');
    web.insert(_el$17, solid.createComponent(lib_atom_atomTextEditor.default, {
      ref(r$) {
        var _ref$3 = lib_helpers.mergeRefs(setRefEditorElement, lib_focusableGroup.focusStop(COMMIT_EDITOR, {
          focus: focusEditor
        }));
        typeof _ref$3 === "function" && _ref$3(r$);
      },
      refModel: setRefEditor,
      softWrapped: true,
      placeholderText: "Commit message",
      lineNumberGutterVisible: false,
      showInvisibles: false,
      autoHeight: false,
      scrollPastEnd: false,
      get buffer() {
        return props.messageBuffer;
      },
      didChangeCursorPosition: didMoveCursor
    }), _el$18);
    _el$18.addEventListener("click", toggleCoAuthorInput);
    var _ref$4 = coAuthorToggleButtonRef;
    typeof _ref$4 === "function" ? web.use(_ref$4, _el$18) : coAuthorToggleButtonRef = _el$18;
    web.insert(_el$18, solid.createComponent(CoAuthorToggleIcon, {
      get focused() {
        return showCoAuthorInput();
      }
    }));
    web.insert(_el$17, solid.createComponent(lib_atom_tooltip, {
      target: coAuthorToggleButtonRef,
      get title() {
        return `${showCoAuthorInput() ? 'Remove' : 'Add'} co-authors`;
      },
      showDelay: TOOLTIP_DELAY
    }), _el$19);
    _el$19.addEventListener("click", toggleHardWrap);
    var _ref$5 = hardWrapToggleButtonRef;
    typeof _ref$5 === "function" ? web.use(_ref$5, _el$19) : hardWrapToggleButtonRef = _el$19;
    web.insert(_el$19, solid.createComponent(HardWrapIcon, {
      get hardWrap() {
        return autoWrap();
      },
      get notApplicable() {
        return isSingleLineMessage() || props.deactivateCommitBox;
      }
    }));
    web.insert(_el$17, solid.createComponent(lib_atom_tooltip, {
      target: hardWrapToggleButtonRef,
      "class": "github-CommitView-hardwrap-tooltip",
      title: "Toggle hard wrap on commit",
      showDelay: TOOLTIP_DELAY
    }), _el$20);
    _el$20.addEventListener("click", toggleExpandedCommitMessageEditor);
    var _ref$6 = expandToggleButtonRef;
    typeof _ref$6 === "function" ? web.use(_ref$6, _el$20) : expandToggleButtonRef = _el$20;
    web.insert(_el$17, solid.createComponent(lib_atom_tooltip, {
      target: expandToggleButtonRef,
      "class": "github-CommitView-expandButton-tooltip",
      title: "Expand commit message editor",
      showDelay: TOOLTIP_DELAY
    }), null);
    web.insert(_el$14, solid.createComponent(solid.Show, {
      get when() {
        return showCoAuthorForm();
      },
      get children() {
        return solid.createComponent(lib_views_coAuthorForm, {
          ref(r$) {
            var _ref$7 = refCoAuthorForm;
            typeof _ref$7 === "function" ? _ref$7(r$) : refCoAuthorForm = r$;
          },
          onSubmit: submitNewCoAuthor,
          onCancel: cancelNewCoAuthor,
          get name() {
            return coAuthorInput();
          }
        });
      }
    }), _el$22);
    web.insert(_el$14, solid.createComponent(solid.Show, {
      get when() {
        return showCoAuthorInput();
      },
      get children() {
        var _el$21 = _tmpl$6();
        var _ref$8 = lib_focusableGroup.focusStop(COAUTHOR_INPUT, {
          focus: () => refCoAuthorSelect?.focus()
        });
        typeof _ref$8 === "function" && web.use(_ref$8, _el$21);
        web.insert(_el$21, solid.createComponent(solid.Show, {
          get when() {
            return pickerVersion() + 1;
          },
          keyed: true,
          children: _version => solid.createComponent(lib_atom_ui_select, {
            ref(r$) {
              var _ref$1 = refCoAuthorSelect;
              typeof _ref$1 === "function" ? _ref$1(r$) : refCoAuthorSelect = r$;
            },
            multiple: true,
            get initialValue() {
              return props.selectedCoAuthors ?? [];
            },
            options: coAuthorOptions,
            format: formatCoAuthor,
            onChange: handleSelectedCoAuthorsChanged,
            "class": "github-CommitView-coAuthorEditor input-textarea native-key-bindings",
            placeholder: "Co-Authors"
          })
        }));
        return _el$21;
      }
    }), _el$22);
    web.insert(_el$22, solid.createComponent(solid.Show, {
      get when() {
        return props.isMerging;
      },
      get children() {
        var _el$23 = _tmpl$7();
        _el$23.addEventListener("click", abortMerge);
        var _ref$9 = lib_helpers.mergeRefs(el => el, lib_focusableGroup.focusStop(ABORT_MERGE_BUTTON));
        typeof _ref$9 === "function" && web.use(_ref$9, _el$23);
        return _el$23;
      }
    }), _el$24);
    _el$24.addEventListener("click", commit);
    var _ref$0 = lib_helpers.mergeRefs(el => commitButtonRef = el, lib_focusableGroup.focusStop(COMMIT_BUTTON));
    typeof _ref$0 === "function" && web.use(_ref$0, _el$24);
    web.insert(_el$24, commitButtonText);
    web.insert(_el$22, solid.createComponent(solid.Show, {
      get when() {
        return commitIsEnabledIfNotAmending();
      },
      get children() {
        return solid.createComponent(lib_atom_tooltip, {
          target: commitButtonRef,
          "class": "github-CommitView-button-tooltip",
          title: `${modKey}-enter to commit`,
          showDelay: TOOLTIP_DELAY
        });
      }
    }), _el$25);
    web.insert(_el$25, remainingCharactersLabel);
    solid.createRenderEffect(_p$ => {
      var _v$3 = key(),
        _v$4 = !props.stagedChangesExist,
        _v$5 = commitViewEditorClassNames(),
        _v$6 = coAuthorToggleButtonClassNames(),
        _v$7 = !commitIsEnabledIfNotAmending(),
        _v$8 = remainingCharactersClassNames();
      _v$3 !== _p$.e && web.setAttribute(_el$14, "data-key", _p$.e = _v$3);
      _v$4 !== _p$.t && (_el$16.disabled = _p$.t = _v$4);
      _v$5 !== _p$.a && web.className(_el$17, _p$.a = _v$5);
      _v$6 !== _p$.o && web.className(_el$18, _p$.o = _v$6);
      _v$7 !== _p$.i && (_el$24.disabled = _p$.i = _v$7);
      _v$8 !== _p$.n && web.className(_el$25, _p$.n = _v$8);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined
    });
    return _el$14;
  })();
}

exports.ABORT_MERGE_BUTTON = ABORT_MERGE_BUTTON;
exports.COAUTHOR_INPUT = COAUTHOR_INPUT;
exports.COMMIT_BUTTON = COMMIT_BUTTON;
exports.COMMIT_EDITOR = COMMIT_EDITOR;
exports.COMMIT_PREVIEW_BUTTON = COMMIT_PREVIEW_BUTTON;
exports.default = CommitView;
