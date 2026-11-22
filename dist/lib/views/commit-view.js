'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index$1 = require('../../index6.js');
var atom$1 = require('atom');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../atom/atom-text-editor.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_helpers = require('../../helpers.js');
var lib_packageConfig = require('../package-config.js');
var lib_models_author = require('../models/author.js');
var lib_views_observeModel = require('./observe-model.js');
require('../../_commonjsHelpers.js');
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
require('../models/model-observer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-CoAuthorForm native-key-bindings"><label class=github-CoAuthorForm-row><span class=github-CoAuthorForm-label>Name:</span><input type=text placeholder="Co-author name"class="input-text github-CoAuthorForm-name"tabindex=1></label><label class=github-CoAuthorForm-row><span class=github-CoAuthorForm-label>Email:</span><input type=email placeholder=foo@bar.com class="input-text github-CoAuthorForm-email"tabindex=2></label><footer class="github-CoAuthorForm-row has-buttons"><button class="btn github-CancelButton"tabindex=3>Cancel</button><button class="btn btn-primary"tabindex=4>Add Co-Author`);

// commands: object
// onSubmit?: function
// onCancel?: function
// name?: string

function CoAuthorForm(rawProps) {
  const props = solid.mergeProps({
    onSubmit: lib_helpers.EMPTY_FUNCTION,
    onCancel: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  let [name, setName] = solid.createSignal(props.name);
  let [email, setEmail] = solid.createSignal('');
  let [submitDisabled, setSubmitDisabled] = solid.createSignal(true);
  const focusFirstInput = () => {
    requestAnimationFrame(nameInputRef.focus());
  };
  const handleNameChange = event => {
    setName(event.target.value);
  };
  const handleEmailChange = event => {
    setEmail(event.target.value);
  };
  const handleCancel = () => {
    props.onCancel();
  };
  const handleConfirm = () => {
    if (!isInputValid) return;
    props.onSubmit(new lib_models_author.default(email(), name()));
  };
  let nameInputRef;
  let emailInputRef;
  solid.onMount(() => focusFirstInput());
  const isInputValid = solid.createMemo(() => {
    if (!name()) return false;
    if (!email().includes('@')) return false;
    return true;
  });
  solid.createEffect(() => {
    setSubmitDisabled(!isInputValid());
  });
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$2.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling,
      _el$8 = _el$5.nextSibling,
      _el$9 = _el$8.firstChild,
      _el$0 = _el$9.nextSibling;
    web.insert(_el$, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: ".github-CoAuthorForm",
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "core:cancel",
          callback: handleCancel
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "core:confirm",
          callback: handleConfirm
        })];
      }
    }), _el$2);
    _el$4.addEventListener("change", handleNameChange);
    var _ref$ = nameInputRef;
    typeof _ref$ === "function" ? web.use(_ref$, _el$4) : nameInputRef = _el$4;
    _el$7.addEventListener("change", handleEmailChange);
    var _ref$2 = emailInputRef;
    typeof _ref$2 === "function" ? web.use(_ref$2, _el$7) : emailInputRef = _el$7;
    _el$9.$$click = handleCancel;
    _el$0.$$click = handleConfirm;
    solid.createRenderEffect(() => _el$0.disabled = submitDisabled());
    solid.createRenderEffect(() => _el$4.value = name());
    solid.createRenderEffect(() => _el$7.value = email());
    return _el$;
  })();
}
web.delegateEvents(["click"]);

var _tmpl$2 = /*#__PURE__*/web.template(`<svg viewBox="0 0 12 7"xmlns=http://www.w3.org/2000/svg><title>Add or remove co-authors</title><path d="M9.875 2.125H12v1.75H9.875V6h-1.75V3.875H6v-1.75h2.125V0h1.75v2.125zM6 6.5a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5V6c0-1.316 2-2 2-2s.114-.204 0-.5c-.42-.31-.472-.795-.5-2C1.587.293 2.434 0 3 0s1.413.293 1.5 1.5c-.028 1.205-.08 1.69-.5 2-.114.295 0 .5 0 .5s2 .684 2 2v.5z">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<svg width=16 height=16 viewBox="0 0 16 16"xmlns=http://www.w3.org/2000/svg><path fill-rule=evenodd>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<svg width=16 height=16 viewBox="0 0 16 16"xmlns=http://www.w3.org/2000/svg><g fill-rule=evenodd><path></path><path fill-rule=nonzero>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div class=github-CommitView-coAuthorEditorWrapper>`),
  _tmpl$7 = /*#__PURE__*/web.template(`<button type=button class="btn github-CommitView-button github-CommitView-abortMerge is-secondary">Abort Merge`),
  _tmpl$8 = /*#__PURE__*/web.template(`<div class=github-CommitView><div class=github-CommitView-buttonWrapper><button class="github-CommitView-commitPreview github-CommitView-button btn"></button></div><div><button></button><button class="github-CommitView-hardwrap hard-wrap-icons"></button><button class="github-CommitView-expandButton icon icon-screen-full"></button></div><footer class=github-CommitView-bar><button class="github-CommitView-button github-CommitView-commit btn btn-primary native-key-bindings"></button><div>`);
const TOOLTIP_DELAY = 200;
class FakeKeyDownEvent extends CustomEvent {
  constructor(kCode) {
    super('keydown', {});
    this.keyCode = kCode;
  }
}
// Focus stops within the commit view. Their order is determined by the DOM.
const COMMIT_PREVIEW_BUTTON = 'commit-preview-button';
const COMMIT_EDITOR = 'commit-editor';
const COAUTHOR_INPUT = 'coauthor-input';
const ABORT_MERGE_BUTTON = 'abort-merge-button';
const COMMIT_BUTTON = 'commit-button';
function CoAuthorToggleIcon(props) {
  const classNames = index.classnames('github-CommitView-coAuthorToggleIcon', {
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
  let classNames = index.classnames('icon', {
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
  const [autoWrap, setAutoWrap] = solid.createSignal(false);
  const [messageBuffer, setMessageBuffer] = solid.createSignal(null);
  // A reactive mirror of the message buffer's text, so that derived values
  // (like whether the commit button is enabled) update as the user types.
  const [commitMessageText, setCommitMessageText] = solid.createSignal(props.messageBuffer.getText());
  const [charactersOnFirstRow, setCharactersOnFirstRow] = solid.createSignal(0);
  const [isCursorOnFirstRow, setIsCursorOnFirstRow] = solid.createSignal(true);
  let refRoot;
  const subscriptions = new atom$1.CompositeDisposable();
  // console.log('[CommitView] props:', props);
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
  solid.onMount(() => {
    setAutoWrap(props.config.get(lib_packageConfig.configKey('automaticCommitMessageWrapping')));
    subscriptions.add(props.config.onDidChange(lib_packageConfig.configKey('automaticCommitMessageWrapping'), ({
      newValue
    }) => setAutoWrap(newValue)), props.messageBuffer.onDidChange(() => setCommitMessageText(props.messageBuffer.getText())));
    let editor = refEditor();
    if (editor) {
      subscriptions.add(editor.onDidChange(() => {
        setCharactersOnFirstRow(editor.lineTextForBufferRow(0).length);
      }), editor.onDidChangeCursorPosition(({
        newBufferPosition
      }) => {
        setIsCursorOnFirstRow(newBufferPosition.row === 0);
      }));
    }
  });
  solid.onCleanup(() => {
    subscriptions.dispose();
  });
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
  const submitNewCoAuthor = newAuthor => {
    props.updateSelectedCoAuthors?.(props.selectedCoAuthors ?? [], newAuthor);
    setShowCoAuthorForm(false);
  };
  const cancelNewCoAuthor = () => setShowCoAuthorForm(false);
  let refCoAuthorSelect;
  let refCoAuthorForm;
  const excludeCoAuthor = () => {
    // TODO
    // const author = refCoAuthorSelect?.getFocusedOption() ?? null;
    {
      return;
    }
  };
  const proxyKeyCode = keyCode => {
    return event => {
      if (!refCoAuthorSelect) return;
      const fakeEvent = new FakeKeyDownEvent(keyCode);
      // TODO
      // refCoAuthorSelect.handleKeyDown(fakeEvent);
      if (fakeEvent.defaultPrevented) {
        event.abortKeyBinding();
      }
    };
  };
  let coAuthorToggleButtonRef;
  let hardWrapToggleButtonRef;
  let expandToggleButtonRef;
  let commitButtonRef;
  const [refEditor, setRefEditor] = solid.createSignal();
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
  const commitViewEditorClassNames = () => index.classnames('github-CommitView-editor', {
    'is-expanded': props.deactivateCommitBox
  });
  const coAuthorToggleButtonClassNames = index.classnames('github-CommitView-coAuthorToggle', {
    focused: showCoAuthorInput()
  });
  const remainingCharactersClassNames = index.classnames('github-CommitView-remaining-characters', remainingCharactersClassName);
  const toggleHardWrap = () => {
    const currentSetting = props.config.get(lib_packageConfig.configKey('automaticCommitMessageWrapping'));
    props.config.set(lib_packageConfig.configKey('automaticCommitMessageWrapping'), !currentSetting);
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
  // let selectFormat = (_item, _type) => {
  //   // TODO
  // };
  const modKey = process.platform === 'darwin' ? 'Cmd' : 'Ctrl';
  return (() => {
    var _el$13 = _tmpl$8(),
      _el$14 = _el$13.firstChild,
      _el$15 = _el$14.firstChild,
      _el$16 = _el$14.nextSibling,
      _el$17 = _el$16.firstChild,
      _el$18 = _el$17.nextSibling,
      _el$19 = _el$18.nextSibling,
      _el$21 = _el$16.nextSibling,
      _el$23 = _el$21.firstChild,
      _el$24 = _el$23.nextSibling;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$13) : refRoot = _el$13;
    web.insert(_el$13, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: "atom-workspace",
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:commit",
          callback: () => commit()
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:amend-last-commit",
          callback: amendLastCommit
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:toggle-expanded-commit-message-editor",
          callback: toggleExpandedCommitMessageEditor
        })];
      }
    }), _el$14);
    web.insert(_el$13, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: ".github-CommitView-coAuthorEditor",
      get children() {
        return [solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-down",
          get callback() {
            return proxyKeyCode(40);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-up",
          get callback() {
            return proxyKeyCode(38);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-enter",
          get callback() {
            return proxyKeyCode(13);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-tab",
          get callback() {
            return proxyKeyCode(9);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-backspace",
          get callback() {
            return proxyKeyCode(8);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-pageup",
          get callback() {
            return proxyKeyCode(33);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-pagedown",
          get callback() {
            return proxyKeyCode(34);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-end",
          get callback() {
            return proxyKeyCode(35);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-home",
          get callback() {
            return proxyKeyCode(36);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-delete",
          get callback() {
            return proxyKeyCode(46);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:selectbox-escape",
          get callback() {
            return proxyKeyCode(27);
          }
        }), solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:co-author-exclude",
          callback: excludeCoAuthor
        })];
      }
    }), _el$14);
    web.insert(_el$13, solid.createComponent(lib_atom_commands.default, {
      get registry() {
        return props.commands;
      },
      target: ".github-CommitView-commitPreview",
      get children() {
        return solid.createComponent(lib_atom_commands.Command, {
          command: "github-solidjs:dive",
          get callback() {
            return props.activateCommitPreview;
          }
        });
      }
    }), _el$14);
    web.addEventListener(_el$15, "click", props.toggleCommitPreview, true);
    var _ref$2 = lib_helpers.mergeRefs(el => el, lib_focusableGroup.focusStop(COMMIT_PREVIEW_BUTTON));
    typeof _ref$2 === "function" && web.use(_ref$2, _el$15);
    web.insert(_el$15, () => props.commitPreviewActive ? 'Hide All Staged Changes' : 'See All Staged Changes');
    web.insert(_el$16, solid.createComponent(lib_atom_atomTextEditor.default, {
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
      get workspace() {
        return props.workspace;
      },
      didChangeCursorPosition: didMoveCursor
    }), _el$17);
    _el$17.$$click = toggleCoAuthorInput;
    var _ref$4 = coAuthorToggleButtonRef;
    typeof _ref$4 === "function" ? web.use(_ref$4, _el$17) : coAuthorToggleButtonRef = _el$17;
    web.className(_el$17, coAuthorToggleButtonClassNames);
    web.insert(_el$17, solid.createComponent(CoAuthorToggleIcon, {
      get focused() {
        return showCoAuthorInput();
      }
    }));
    web.insert(_el$16, solid.createComponent(lib_atom_tooltip, {
      get manager() {
        return props.tooltips;
      },
      target: coAuthorToggleButtonRef,
      get title() {
        return `${showCoAuthorInput() ? 'Remove' : 'Add'} co-authors`;
      },
      showDelay: TOOLTIP_DELAY
    }), _el$18);
    _el$18.$$click = toggleHardWrap;
    var _ref$5 = hardWrapToggleButtonRef;
    typeof _ref$5 === "function" ? web.use(_ref$5, _el$18) : hardWrapToggleButtonRef = _el$18;
    web.insert(_el$18, solid.createComponent(HardWrapIcon, {
      get hardWrap() {
        return autoWrap();
      },
      get notApplicable() {
        return isSingleLineMessage() || props.deactivateCommitBox;
      }
    }));
    web.insert(_el$16, solid.createComponent(lib_atom_tooltip, {
      get manager() {
        return props.tooltips;
      },
      target: hardWrapToggleButtonRef,
      "class": "github-CommitView-hardwrap-tooltip",
      title: "Toggle hard wrap on commit",
      showDelay: TOOLTIP_DELAY
    }), _el$19);
    _el$19.$$click = toggleExpandedCommitMessageEditor;
    var _ref$6 = expandToggleButtonRef;
    typeof _ref$6 === "function" ? web.use(_ref$6, _el$19) : expandToggleButtonRef = _el$19;
    web.insert(_el$16, solid.createComponent(lib_atom_tooltip, {
      get manager() {
        return props.tooltips;
      },
      target: expandToggleButtonRef,
      "class": "github-CommitView-expandButton-tooltip",
      title: "Expand commit message editor",
      showDelay: TOOLTIP_DELAY
    }), null);
    web.insert(_el$13, solid.createComponent(solid.Show, {
      get when() {
        return showCoAuthorForm();
      },
      get children() {
        return solid.createComponent(CoAuthorForm, {
          ref(r$) {
            var _ref$7 = refCoAuthorForm;
            typeof _ref$7 === "function" ? _ref$7(r$) : refCoAuthorForm = r$;
          },
          get commands() {
            return props.commands;
          },
          onSubmit: submitNewCoAuthor,
          onCancel: cancelNewCoAuthor,
          get name() {
            return coAuthorInput();
          }
        });
      }
    }), _el$21);
    web.insert(_el$13, solid.createComponent(solid.Show, {
      get when() {
        return showCoAuthorInput();
      },
      get children() {
        var _el$20 = _tmpl$6();
        var _ref$8 = lib_focusableGroup.focusStop(COAUTHOR_INPUT, {
          focus: () => refCoAuthorSelect?.focus()
        });
        typeof _ref$8 === "function" && web.use(_ref$8, _el$20);
        web.insert(_el$20, solid.createComponent(lib_views_observeModel, {
          get model() {
            return props.userStore;
          },
          fetchData: () => Promise.resolve(props.userStore.getUsers()),
          children: mentionableUsers => {
            // TODO: Implement equivalent
            return solid.createComponent(index$1.Select, {
              ref(r$) {
                var _ref$1 = refCoAuthorSelect;
                typeof _ref$1 === "function" ? _ref$1(r$) : refCoAuthorSelect = r$;
              },
              "class": "github-CommitView-coAuthorEditor input-textarea native-key-bindings",
              placeholder: "Co-Authors",
              options: mentionableUsers
            });
          }
        }));
        return _el$20;
      }
    }), _el$21);
    web.insert(_el$21, solid.createComponent(solid.Show, {
      get when() {
        return props.isMerging;
      },
      get children() {
        var _el$22 = _tmpl$7();
        _el$22.$$click = abortMerge;
        var _ref$9 = lib_helpers.mergeRefs(el => el, lib_focusableGroup.focusStop(ABORT_MERGE_BUTTON));
        typeof _ref$9 === "function" && web.use(_ref$9, _el$22);
        return _el$22;
      }
    }), _el$23);
    _el$23.$$click = commit;
    var _ref$0 = lib_helpers.mergeRefs(el => commitButtonRef = el, lib_focusableGroup.focusStop(COMMIT_BUTTON));
    typeof _ref$0 === "function" && web.use(_ref$0, _el$23);
    web.insert(_el$23, commitButtonText);
    web.insert(_el$21, solid.createComponent(solid.Show, {
      get when() {
        return commitIsEnabledIfNotAmending();
      },
      get children() {
        return solid.createComponent(lib_atom_tooltip, {
          get manager() {
            return props.tooltips;
          },
          target: commitButtonRef,
          "class": "github-CommitView-button-tooltip",
          title: `${modKey}-enter to commit`,
          showDelay: TOOLTIP_DELAY
        });
      }
    }), _el$24);
    web.className(_el$24, remainingCharactersClassNames);
    web.insert(_el$24, remainingCharactersLabel);
    solid.createRenderEffect(_p$ => {
      var _v$3 = key(),
        _v$4 = !props.stagedChangesExist,
        _v$5 = commitViewEditorClassNames(),
        _v$6 = !commitIsEnabledIfNotAmending();
      _v$3 !== _p$.e && web.setAttribute(_el$13, "data-key", _p$.e = _v$3);
      _v$4 !== _p$.t && (_el$15.disabled = _p$.t = _v$4);
      _v$5 !== _p$.a && web.className(_el$16, _p$.a = _v$5);
      _v$6 !== _p$.o && (_el$23.disabled = _p$.o = _v$6);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined
    });
    return _el$13;
  })();
}
web.delegateEvents(["click"]);

exports.ABORT_MERGE_BUTTON = ABORT_MERGE_BUTTON;
exports.COAUTHOR_INPUT = COAUTHOR_INPUT;
exports.COMMIT_BUTTON = COMMIT_BUTTON;
exports.COMMIT_EDITOR = COMMIT_EDITOR;
exports.COMMIT_PREVIEW_BUTTON = COMMIT_PREVIEW_BUTTON;
exports.default = CommitView;
