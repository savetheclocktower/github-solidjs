'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var solid = require('../../solid.js');
var atom$1 = require('atom');
var index = require('../../index4.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_models_author = require('../models/author.js');
var lib_views_observeModel = require('./observe-model.js');
require('../../_commonjsHelpers.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('./loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

// src/create-select.tsx
var createSelect = (props) => {
  const config = solid.mergeProps({
    multiple: false,
    disabled: false,
    optionToValue: (option) => option,
    isOptionDisabled: (option) => false
  }, props);
  const parseValue = (value2) => {
    if (config.multiple && Array.isArray(value2)) {
      return value2;
    } else if (!config.multiple && !Array.isArray(value2)) {
      return value2 !== null ? [value2] : [];
    } else {
      throw new Error(`Incompatible value type for ${config.multiple ? "multple" : "single"} select.`);
    }
  };
  const [_value, _setValue] = solid.createSignal(config.initialValue !== void 0 ? parseValue(config.initialValue) : []);
  const value = () => config.multiple ? _value() : _value()[0] || null;
  const setValue = (value2) => _setValue(parseValue(value2));
  const clearValue = () => _setValue([]);
  const hasValue = () => !!(config.multiple ? value().length : value());
  solid.createEffect(solid.on(_value, () => config.onChange?.(value()), {
    defer: true
  }));
  const [inputValue, setInputValue] = solid.createSignal("");
  const clearInputValue = () => setInputValue("");
  const hasInputValue = () => !!inputValue().length;
  solid.createEffect(solid.on(inputValue, (inputValue2) => config.onInput?.(inputValue2), {
    defer: true
  }));
  solid.createEffect(solid.on(inputValue, (inputValue2) => {
    if (inputValue2 && !isOpen()) {
      setIsOpen(true);
    }
  }, {
    defer: true
  }));
  const options = typeof config.options === "function" ? solid.createMemo(() => config.options(inputValue()), config.options(inputValue())) : () => config.options;
  const optionsCount = () => options().length;
  const pickOption = (option) => {
    if (config.isOptionDisabled(option)) return;
    const value2 = config.optionToValue(option);
    if (config.multiple) {
      setValue([..._value(), value2]);
    } else {
      setValue(value2);
      setIsActive(false);
    }
    setIsOpen(false);
  };
  const [isActive, setIsActive] = solid.createSignal(false);
  const [isOpen, setIsOpen] = solid.createSignal(false);
  const toggleOpen = () => setIsOpen(!isOpen());
  const [focusedOptionIndex, setFocusedOptionIndex] = solid.createSignal(-1);
  const focusedOption = () => options()[focusedOptionIndex()];
  const isOptionFocused = (option) => option === focusedOption();
  const focusOption = (direction) => {
    if (!optionsCount()) setFocusedOptionIndex(-1);
    const max = optionsCount() - 1;
    const delta = direction === "next" ? 1 : -1;
    let index = focusedOptionIndex() + delta;
    if (index > max) {
      index = 0;
    }
    if (index < 0) {
      index = max;
    }
    setFocusedOptionIndex(index);
  };
  const focusPreviousOption = () => focusOption("previous");
  const focusNextOption = () => focusOption("next");
  solid.createEffect(solid.on(options, (options2) => {
    if (isOpen()) setFocusedOptionIndex(Math.min(0, options2.length - 1));
  }, {
    defer: true
  }));
  solid.createEffect(solid.on(() => config.disabled, (isDisabled) => {
    if (isDisabled && isOpen()) {
      setIsOpen(false);
    }
  }));
  solid.createEffect(solid.on(isOpen, (isOpen2) => {
    if (isOpen2) {
      if (focusedOptionIndex() === -1) focusNextOption();
      setIsActive(true);
    } else {
      if (focusedOptionIndex() > -1) setFocusedOptionIndex(-1);
      setInputValue("");
    }
  }, {
    defer: true
  }));
  solid.createEffect(solid.on(focusedOptionIndex, (focusedOptionIndex2) => {
    if (focusedOptionIndex2 > -1 && !isOpen()) {
      setIsOpen(true);
    }
  }, {
    defer: true
  }));
  const onFocusIn = () => setIsActive(true);
  const onFocusOut = () => {
    setIsActive(false);
    setIsOpen(false);
  };
  const onMouseDown = (event) => event.preventDefault();
  const onClick = (event) => {
    if (!config.disabled && !hasInputValue()) toggleOpen();
  };
  const onInput = (event) => {
    setInputValue(event.target.value);
  };
  const onKeyDown = (event) => {
    switch (event.key) {
      case "ArrowDown":
        focusNextOption();
        break;
      case "ArrowUp":
        focusPreviousOption();
        break;
      case "Enter":
        if (isOpen() && focusedOption()) {
          pickOption(focusedOption());
          break;
        }
        return;
      case "Escape":
        if (isOpen()) {
          setIsOpen(false);
          break;
        }
        return;
      case "Delete":
      case "Backspace":
        if (inputValue()) {
          return;
        }
        if (config.multiple) {
          const currentValue = value();
          setValue([...currentValue.slice(0, -1)]);
        } else {
          clearValue();
        }
        break;
      case " ":
        if (inputValue()) {
          return;
        }
        if (!isOpen()) {
          setIsOpen(true);
        } else {
          if (focusedOption()) {
            pickOption(focusedOption());
          }
        }
        break;
      case "Tab":
        if (focusedOption() && isOpen()) {
          pickOption(focusedOption());
          break;
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  };
  return {
    options,
    value,
    setValue,
    hasValue,
    clearValue,
    inputValue,
    setInputValue,
    hasInputValue,
    clearInputValue,
    isOpen,
    setIsOpen,
    toggleOpen,
    isActive,
    setIsActive,
    get multiple() {
      return config.multiple;
    },
    get disabled() {
      return config.disabled;
    },
    pickOption,
    isOptionFocused,
    isOptionDisabled: config.isOptionDisabled,
    onFocusIn,
    onFocusOut,
    onMouseDown,
    onClick,
    onInput,
    onKeyDown
  };
};
var _tmpl$2$1 = /* @__PURE__ */ web.template(`<div>`);
var _tmpl$22 = /* @__PURE__ */ web.template(`<div class=solid-select-control>`);
var _tmpl$3$1 = /* @__PURE__ */ web.template(`<div class=solid-select-placeholder>`);
var _tmpl$4$1 = /* @__PURE__ */ web.template(`<div class=solid-select-single-value>`);
var _tmpl$5$1 = /* @__PURE__ */ web.template(`<div class=solid-select-multi-value><span></span><button type=button class=solid-select-multi-value-remove>\u2A2F`);
var _tmpl$6$1 = /* @__PURE__ */ web.template(`<input class=solid-select-input type=text tabindex=0 autocomplete=off autocapitalize=none autocorrect=off size=1>`);
var _tmpl$7$1 = /* @__PURE__ */ web.template(`<div class=solid-select-list>`);
var _tmpl$8 = /* @__PURE__ */ web.template(`<div class=solid-select-list-placeholder>`);
var _tmpl$9 = /* @__PURE__ */ web.template(`<div class=solid-select-option>`);
var SelectContext = solid.createContext();
var useSelect = () => {
  const context = solid.useContext(SelectContext);
  if (!context) throw new Error("No SelectContext found in ancestry.");
  return context;
};
var Select = (props) => {
  const [selectProps, local] = solid.splitProps(solid.mergeProps({
    format: (data, type) => data,
    placeholder: "Select...",
    readonly: typeof props.options !== "function",
    loading: false,
    loadingPlaceholder: "Loading...",
    emptyPlaceholder: "No options"
  }, props), ["options", "optionToValue", "isOptionDisabled", "multiple", "disabled", "onInput", "onChange"]);
  const select = createSelect(selectProps);
  solid.createEffect(solid.on(() => local.initialValue, (value) => value !== void 0 && select.setValue(value)));
  return solid.createComponent(SelectContext.Provider, {
    value: select,
    get children() {
      return solid.createComponent(Container, {
        get ["class"]() {
          return local.class;
        },
        get children() {
          return [solid.createComponent(Control, {
            get id() {
              return local.id;
            },
            get name() {
              return local.name;
            },
            get format() {
              return local.format;
            },
            get placeholder() {
              return local.placeholder;
            },
            get autofocus() {
              return local.autofocus;
            },
            get readonly() {
              return local.readonly;
            },
            ref(r$) {
              var _ref$ = props.ref;
              typeof _ref$ === "function" ? _ref$(r$) : props.ref = r$;
            }
          }), solid.createComponent(List, {
            get loading() {
              return local.loading;
            },
            get loadingPlaceholder() {
              return local.loadingPlaceholder;
            },
            get emptyPlaceholder() {
              return local.emptyPlaceholder;
            },
            get format() {
              return local.format;
            }
          })];
        }
      });
    }
  });
};
var Container = (props) => {
  const select = useSelect();
  return (() => {
    var _el$ = _tmpl$2$1();
    _el$.$$mousedown = (event) => {
      select.onMouseDown(event);
      event.currentTarget.getElementsByTagName("input")[0].focus();
    };
    web.addEventListener(_el$, "focusout", select.onFocusOut, true);
    web.addEventListener(_el$, "focusin", select.onFocusIn, true);
    web.insert(_el$, () => props.children);
    solid.createRenderEffect((_p$) => {
      var _v$ = `solid-select-container ${props.class !== void 0 ? props.class : ""}`, _v$2 = select.disabled;
      _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$, "data-disabled", _p$.t = _v$2);
      return _p$;
    }, {
      e: void 0,
      t: void 0
    });
    return _el$;
  })();
};
var Control = (props) => {
  const select = useSelect();
  const removeValue = (index) => {
    const value = select.value();
    select.setValue([...value.slice(0, index), ...value.slice(index + 1)]);
  };
  return (() => {
    var _el$2 = _tmpl$22();
    web.addEventListener(_el$2, "click", select.onClick, true);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return web.memo(() => !!!select.hasValue())() && !select.hasInputValue();
      },
      get children() {
        return solid.createComponent(Placeholder, {
          get children() {
            return props.placeholder;
          }
        });
      }
    }), null);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return web.memo(() => !!(select.hasValue() && !select.multiple))() && !select.hasInputValue();
      },
      get children() {
        return solid.createComponent(SingleValue, {
          get children() {
            return props.format(select.value(), "value");
          }
        });
      }
    }), null);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return select.hasValue() && select.multiple;
      },
      get children() {
        return solid.createComponent(solid.For, {
          get each() {
            return select.value();
          },
          children: (value, index) => solid.createComponent(MultiValue, {
            onRemove: () => removeValue(index()),
            get children() {
              return props.format(value, "value");
            }
          })
        });
      }
    }), null);
    web.insert(_el$2, solid.createComponent(Input, {
      get id() {
        return props.id;
      },
      get name() {
        return props.name;
      },
      get autofocus() {
        return props.autofocus;
      },
      get readonly() {
        return props.readonly;
      },
      ref(r$) {
        var _ref$2 = props.ref;
        typeof _ref$2 === "function" ? _ref$2(r$) : props.ref = r$;
      }
    }), null);
    solid.createRenderEffect((_p$) => {
      var _v$3 = select.multiple, _v$4 = select.hasValue(), _v$5 = select.disabled;
      _v$3 !== _p$.e && web.setAttribute(_el$2, "data-multiple", _p$.e = _v$3);
      _v$4 !== _p$.t && web.setAttribute(_el$2, "data-has-value", _p$.t = _v$4);
      _v$5 !== _p$.a && web.setAttribute(_el$2, "data-disabled", _p$.a = _v$5);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0
    });
    return _el$2;
  })();
};
var Placeholder = (props) => {
  return (() => {
    var _el$3 = _tmpl$3$1();
    web.insert(_el$3, () => props.children);
    return _el$3;
  })();
};
var SingleValue = (props) => {
  return (() => {
    var _el$4 = _tmpl$4$1();
    web.insert(_el$4, () => props.children);
    return _el$4;
  })();
};
var MultiValue = (props) => {
  useSelect();
  return (() => {
    var _el$5 = _tmpl$5$1(), _el$6 = _el$5.firstChild, _el$7 = _el$6.nextSibling;
    web.insert(_el$6, () => props.children);
    _el$7.$$click = (event) => {
      event.stopPropagation();
      props.onRemove();
    };
    return _el$5;
  })();
};
var Input = (props) => {
  const select = useSelect();
  return (() => {
    var _el$8 = _tmpl$6$1();
    _el$8.$$mousedown = (event) => {
      event.stopPropagation();
    };
    _el$8.$$keydown = (event) => {
      select.onKeyDown(event);
      if (!event.defaultPrevented) {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          event.target.blur();
        }
      }
    };
    web.addEventListener(_el$8, "input", select.onInput, true);
    var _ref$3 = props.ref;
    typeof _ref$3 === "function" ? web.use(_ref$3, _el$8) : props.ref = _el$8;
    solid.createRenderEffect((_p$) => {
      var _v$6 = props.id, _v$7 = props.name, _v$8 = select.multiple, _v$9 = select.isActive(), _v$10 = props.autofocus, _v$11 = props.readonly, _v$12 = select.disabled;
      _v$6 !== _p$.e && web.setAttribute(_el$8, "id", _p$.e = _v$6);
      _v$7 !== _p$.t && web.setAttribute(_el$8, "name", _p$.t = _v$7);
      _v$8 !== _p$.a && web.setAttribute(_el$8, "data-multiple", _p$.a = _v$8);
      _v$9 !== _p$.o && web.setAttribute(_el$8, "data-is-active", _p$.o = _v$9);
      _v$10 !== _p$.i && (_el$8.autofocus = _p$.i = _v$10);
      _v$11 !== _p$.n && (_el$8.readOnly = _p$.n = _v$11);
      _v$12 !== _p$.s && (_el$8.disabled = _p$.s = _v$12);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0,
      n: void 0,
      s: void 0
    });
    solid.createRenderEffect(() => _el$8.value = select.inputValue());
    return _el$8;
  })();
};
var List = (props) => {
  const select = useSelect();
  return solid.createComponent(solid.Show, {
    get when() {
      return select.isOpen();
    },
    get children() {
      var _el$9 = _tmpl$7$1();
      web.insert(_el$9, solid.createComponent(solid.Show, {
        get when() {
          return !props.loading;
        },
        get fallback() {
          return (() => {
            var _el$10 = _tmpl$8();
            web.insert(_el$10, () => props.loadingPlaceholder);
            return _el$10;
          })();
        },
        get children() {
          return solid.createComponent(solid.For, {
            get each() {
              return select.options();
            },
            get fallback() {
              return (() => {
                var _el$11 = _tmpl$8();
                web.insert(_el$11, () => props.emptyPlaceholder);
                return _el$11;
              })();
            },
            children: (option) => solid.createComponent(Option, {
              option,
              get children() {
                return props.format(option, "option");
              }
            })
          });
        }
      }));
      return _el$9;
    }
  });
};
var Option = (props) => {
  const select = useSelect();
  const scrollIntoViewOnFocus = (element) => {
    solid.createEffect(() => {
      if (select.isOptionFocused(props.option)) {
        element.scrollIntoView({
          block: "nearest"
        });
      }
    });
  };
  return (() => {
    var _el$12 = _tmpl$9();
    _el$12.$$click = () => select.pickOption(props.option);
    web.use(scrollIntoViewOnFocus, _el$12);
    web.insert(_el$12, () => props.children);
    solid.createRenderEffect((_p$) => {
      var _v$13 = select.isOptionDisabled(props.option), _v$14 = select.isOptionFocused(props.option);
      _v$13 !== _p$.e && web.setAttribute(_el$12, "data-disabled", _p$.e = _v$13);
      _v$14 !== _p$.t && web.setAttribute(_el$12, "data-focused", _p$.t = _v$14);
      return _p$;
    }, {
      e: void 0,
      t: void 0
    });
    return _el$12;
  })();
};
web.delegateEvents(["focusin", "focusout", "mousedown", "click", "input", "keydown"]);

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-CoAuthorForm native-key-bindings"><label class=github-CoAuthorForm-row><span class=github-CoAuthorForm-label>Name:</span><input type=text placeholder="Co-author name"class="input-text github-CoAuthorForm-name"tabindex=1></label><label class=github-CoAuthorForm-row><span class=github-CoAuthorForm-label>Email:</span><input type=email placeholder=foo@bar.com class="input-text github-CoAuthorForm-email"tabindex=2></label><footer class="github-CoAuthorForm-row has-buttons"><button class="btn github-CancelButton"tabindex=3>Cancel</button><button class="btn btn-primary"tabindex=4>Add Co-Author`);

// commands: object
// onSubmit?: function
// onCancel?: function
// name?: string

function CoAuthorForm(rawProps) {
  const props = solid.mergeProps({
    onSubmit: lib_gitPromptServer.EMPTY_FUNCTION,
    onCancel: lib_gitPromptServer.EMPTY_FUNCTION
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
  _tmpl$6 = /*#__PURE__*/web.template(`<button type=button class="btn github-CommitView-button github-CommitView-abortMerge is-secondary">Abort Merge`),
  _tmpl$7 = /*#__PURE__*/web.template(`<div class=github-CommitView><div class=github-CommitView-buttonWrapper><button class="github-CommitView-commitPreview github-CommitView-button btn"></button></div><div><button></button><button class="github-CommitView-hardwrap hard-wrap-icons"></button><button class="github-CommitView-expandButton icon icon-screen-full"></button></div><footer class=github-CommitView-bar><button class="github-CommitView-button github-CommitView-commit btn btn-primary native-key-bindings"></button><div>`);
// import RecentCommitsView from './recent-commits-view';
// import { focus as recentCommitsViewFocus } from './recent-commits-view';
// import StagingView from './staging-view';
// import { focus as stagingViewFocus } from './staging-view';
const TOOLTIP_DELAY = 200;
class FakeKeyDownEvent extends CustomEvent {
  constructor(kCode) {
    super('keydown', {});
    this.keyCode = kCode;
  }
}
const focus = {
  states: {
    COMMIT_PREVIEW_BUTTON: Symbol('commit-preview-button'),
    EDITOR: Symbol('commit-editor'),
    COAUTHOR_INPUT: Symbol('coauthor-input'),
    ABORT_MERGE_BUTTON: Symbol('commit-abort-merge-button'),
    COMMIT_BUTTON: Symbol('commit-button'),
    LAST_FOCUS: Symbol('last-focus')
  }
};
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
  const [commitMessageText, setCommitMessageText] = solid.createSignal('');
  const [charactersOnFirstRow, setCharactersOnFirstRow] = solid.createSignal(0);
  const [isCursorOnFirstRow, setIsCursorOnFirstRow] = solid.createSignal(true);
  let refRoot;
  const subscriptions = new atom$1.CompositeDisposable();
  // const focusManager = new FocusManager(refRoot);
  // const advanceFocusFrom = (currentFocus) => {
  //   const f = focus;
  //
  //   let next = null;
  //   switch (currentFocus) {
  //     case f.COMMIT_PREVIEW_BUTTON:
  //       next = f.EDITOR;
  //       break;
  //     case f.EDITOR:
  //       if (showCoAuthorInput()) {
  //         next = f.COAUTHOR_INPUT;
  //       } else if (props.isMerging) {
  //         next = f.ABORT_MERGE_BUTTON;
  //       } else if (commitIsEnabled(false)) {
  //         next = f.COMMIT_BUTTON;
  //       } else {
  //         next = recentCommitsViewFocus.firstFocus;
  //       }
  //       break;
  //     case f.COAUTHOR_INPUT:
  //       if (props.isMerging) {
  //         next = f.ABORT_MERGE_BUTTON;
  //       } else if (commitIsEnabled(false)) {
  //         next = f.COMMIT_BUTTON;
  //       } else {
  //         next = recentCommitsViewFocus.firstFocus;
  //       }
  //       break;
  //     case f.ABORT_MERGE_BUTTON:
  //       next = commitIsEnabled(false)
  //         ? f.COMMIT_BUTTON
  //         : recentCommitsViewFocus.firstFocus;
  //       break;
  //     case f.COMMIT_BUTTON:
  //       next = recentCommitsViewFocus.firstFocus;
  //       break;
  //   }
  //
  //   return Promise.resolve(next);
  // };
  //
  // const retreatFocusFrom = (currentFocus) => {
  //   const f = this.constructor.focus;
  //
  //   let previous = null;
  //   switch (currentFocus) {
  //     case f.COMMIT_BUTTON:
  //       if (props.isMerging) {
  //         previous = f.ABORT_MERGE_BUTTON;
  //       } else if (showCoAuthorInput()) {
  //         previous = f.COAUTHOR_INPUT;
  //       } else {
  //         previous = f.EDITOR;
  //       }
  //       break;
  //     case f.ABORT_MERGE_BUTTON:
  //       previous = showCoAuthorInput() ? f.COAUTHOR_INPUT : f.EDITOR;
  //       break;
  //     case f.COAUTHOR_INPUT:
  //       previous = f.EDITOR;
  //       break;
  //     case f.EDITOR:
  //       previous = f.COMMIT_PREVIEW_BUTTON;
  //       break;
  //     case f.COMMIT_PREVIEW_BUTTON:
  //       previous = stagingViewFocus.lastFocus;
  //       break;
  //   }
  //
  //   return Promise.resolve(previous);
  // };
  //
  // const setFocus = (currentFocus) => {
  //   let fallback = false;
  //   const focusElement = (element) => {
  //     if (!element) return false;
  //     element.focus();
  //     return true;
  //   };
  //
  //   if (currentFocus === focus.states.COMMIT_PREVIEW_BUTTON) {
  //     if (focusElement(refCommitPreviewButton)) {
  //       return true;
  //     }
  //   }
  //
  //   if (currentFocus === focus.states.EDITOR) {
  //     if (refEditorComponent) {
  //       if (props.messageBuffer.getText().length > 0 && !isValidMessage()) {
  //         // There is likely a commit message template present. We want the
  //         // cursor to be at the beginning, not at the end of the template.
  //
  //         // @ts-ignore
  //         refEditorComponent.getModel().setCursorBufferPosition([0, 0]);
  //         // @ts-ignore
  //         refEditorComponent.getElement().focus();
  //         return true;
  //       }
  //     }
  //   }
  //
  //   if (currentFocus === focus.states.ABORT_MERGE_BUTTON) {
  //     if (focusElement(refAbortMergeButton)) {
  //       return true;
  //     }
  //     fallback = true;
  //   }
  //
  //   if (currentFocus === focus.states.COMMIT_BUTTON) {
  //     if (focusElement(refCommitButton)) {
  //       return true;
  //     }
  //     fallback = true;
  //   }
  //
  //   if (currentFocus === focus.states.COAUTHOR_INPUT) {
  //     if (focusElement(refCoAuthorSelect)) {
  //       return true;
  //     }
  //     fallback = true;
  //   }
  //
  //   if (currentFocus === focus.lastFocus) {
  //     if (commitIsEnabled(false)) {
  //       return setFocus(focus.states.COMMIT_BUTTON);
  //     } else if (props.isMerging) {
  //       return setFocus(focus.states.ABORT_MERGE_BUTTON);
  //     } else if (showCoAuthorInput()) {
  //       return setFocus(focus.states.COAUTHOR_INPUT);
  //     } else {
  //       return setFocus(focus.states.EDITOR);
  //     }
  //   }
  //
  //   if (fallback && refEditorComponent) {
  //     // @ts-ignore
  //     refEditorComponent.getElement().focus();
  //     return true;
  //   }
  //
  //   return false;
  // };
  // const getFocus = (element) => {
  //   if (!refRoot) return null;
  //   return refRoot.contains(element) ? stagingViewFocus.states.STAGING : null;
  // };
  //
  // focusManager.setOverrides({
  //   advanceFocusFrom,
  //   retreatFocusFrom,
  //   getFocus,
  //   setFocus
  // });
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
    setAutoWrap(props.config.get('github.automaticCommitMessageWrapping'));
    subscriptions.add(props.config.onDidChange('github.automaticCommitMessageWrapping', ({
      newValue
    }) => setAutoWrap(newValue))
    // props.messageBuffer.onDidChange((event) =>
    //   setMessageBuffer(event.newB)
    // )
    );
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
  const isValidMessage = () => props.messageBuffer.getText().replace(/^#.*$/gm, '').trim().length !== 0;
  const isSingleLineMessage = () => props.messageBuffer.getText().split(lib_gitPromptServer.LINE_ENDING_REGEX).length === 1;
  solid.createMemo(() => {
    return !props.isCommitting && !props.mergeConflictsExist && props.lastCommit?.isPresent() && (props.deactivateCommitBox || true);
  });
  const commitIsEnabledIfNotAmending = solid.createMemo(() => {
    return !props.isCommitting && props.stagedChangesExist && !props.mergeConflictsExist && props.lastCommit?.isPresent() && (props.deactivateCommitBox || isValidMessage);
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
  // TODO
  // const getFocus = (element) => {
  //
  // };
  let commitPreviewButtonRef;
  let coAuthorToggleButtonRef;
  let hardWrapToggleButtonRef;
  let expandToggleButtonRef;
  let abortMergeButtonRef;
  let commitButtonRef;
  const [refEditor, setRefEditor] = solid.createSignal();
  const [_refEditorElement, setRefEditorElement] = solid.createSignal();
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
  const showAbortMergeButton = props.isMerging;
  const toggleHardWrap = () => {
    const currentSetting = props.config.get('github.automaticCommitMessageWrapping');
    props.config.set('github.automaticCommitMessageWrapping', !currentSetting);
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
    var _el$13 = _tmpl$7(),
      _el$14 = _el$13.firstChild,
      _el$15 = _el$14.firstChild,
      _el$16 = _el$14.nextSibling,
      _el$17 = _el$16.firstChild,
      _el$18 = _el$17.nextSibling,
      _el$19 = _el$18.nextSibling,
      _el$20 = _el$16.nextSibling,
      _el$22 = _el$20.firstChild,
      _el$23 = _el$22.nextSibling;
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
    var _ref$2 = commitPreviewButtonRef;
    typeof _ref$2 === "function" ? web.use(_ref$2, _el$15) : commitPreviewButtonRef = _el$15;
    web.insert(_el$15, () => props.commitPreviewActive ? 'Hide All Staged Changes' : 'See All Staged Changes');
    web.insert(_el$16, solid.createComponent(lib_gitPromptServer.AtomTextEditor, {
      ref: setRefEditorElement,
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
    var _ref$3 = coAuthorToggleButtonRef;
    typeof _ref$3 === "function" ? web.use(_ref$3, _el$17) : coAuthorToggleButtonRef = _el$17;
    web.className(_el$17, coAuthorToggleButtonClassNames);
    web.insert(_el$17, solid.createComponent(CoAuthorToggleIcon, {
      get focused() {
        return showCoAuthorInput();
      }
    }));
    web.insert(_el$16, solid.createComponent(lib_gitPromptServer.Tooltip, {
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
    var _ref$4 = hardWrapToggleButtonRef;
    typeof _ref$4 === "function" ? web.use(_ref$4, _el$18) : hardWrapToggleButtonRef = _el$18;
    web.insert(_el$18, solid.createComponent(HardWrapIcon, {
      get hardWrap() {
        return autoWrap();
      },
      get notApplicable() {
        return isSingleLineMessage() || props.deactivateCommitBox;
      }
    }));
    web.insert(_el$16, solid.createComponent(lib_gitPromptServer.Tooltip, {
      get manager() {
        return props.tooltips;
      },
      target: hardWrapToggleButtonRef,
      "class": "github-CommitView-hardwrap-tooltip",
      title: "Toggle hard wrap on commit",
      showDelay: TOOLTIP_DELAY
    }), _el$19);
    _el$19.$$click = toggleExpandedCommitMessageEditor;
    var _ref$5 = expandToggleButtonRef;
    typeof _ref$5 === "function" ? web.use(_ref$5, _el$19) : expandToggleButtonRef = _el$19;
    web.insert(_el$16, solid.createComponent(lib_gitPromptServer.Tooltip, {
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
            var _ref$6 = refCoAuthorForm;
            typeof _ref$6 === "function" ? _ref$6(r$) : refCoAuthorForm = r$;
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
    }), _el$20);
    web.insert(_el$13, solid.createComponent(solid.Show, {
      get when() {
        return showCoAuthorInput();
      },
      get children() {
        return solid.createComponent(lib_views_observeModel, {
          get model() {
            return props.userStore;
          },
          fetchData: () => Promise.resolve(props.userStore.getUsers()),
          children: mentionableUsers => {
            // TODO: Implement equivalent
            return solid.createComponent(Select, {
              ref(r$) {
                var _ref$9 = refCoAuthorSelect;
                typeof _ref$9 === "function" ? _ref$9(r$) : refCoAuthorSelect = r$;
              },
              "class": "github-CommitView-coAuthorEditor input-textarea native-key-bindings",
              placeholder: "Co-Authors",
              options: mentionableUsers
            });
          }
        });
      }
    }), _el$20);
    web.insert(_el$20, solid.createComponent(solid.Show, {
      when: showAbortMergeButton,
      get children() {
        var _el$21 = _tmpl$6();
        _el$21.$$click = abortMerge;
        var _ref$7 = abortMergeButtonRef;
        typeof _ref$7 === "function" ? web.use(_ref$7, _el$21) : abortMergeButtonRef = _el$21;
        return _el$21;
      }
    }), _el$22);
    _el$22.$$click = commit;
    var _ref$8 = commitButtonRef;
    typeof _ref$8 === "function" ? web.use(_ref$8, _el$22) : commitButtonRef = _el$22;
    web.insert(_el$22, commitButtonText);
    web.insert(_el$20, solid.createComponent(solid.Show, {
      get when() {
        return commitIsEnabledIfNotAmending();
      },
      get children() {
        return solid.createComponent(lib_gitPromptServer.Tooltip, {
          get manager() {
            return props.tooltips;
          },
          target: commitButtonRef,
          "class": "github-CommitView-button-tooltip",
          title: `${modKey}-enter to commit`,
          showDelay: TOOLTIP_DELAY
        });
      }
    }), _el$23);
    web.className(_el$23, remainingCharactersClassNames);
    web.insert(_el$23, remainingCharactersLabel);
    solid.createRenderEffect(_p$ => {
      var _v$3 = key(),
        _v$4 = !props.stagedChangesExist,
        _v$5 = commitViewEditorClassNames(),
        _v$6 = !commitIsEnabledIfNotAmending();
      _v$3 !== _p$.e && web.setAttribute(_el$13, "data-key", _p$.e = _v$3);
      _v$4 !== _p$.t && (_el$15.disabled = _p$.t = _v$4);
      _v$5 !== _p$.a && web.className(_el$16, _p$.a = _v$5);
      _v$6 !== _p$.o && (_el$22.disabled = _p$.o = _v$6);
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

exports.default = CommitView;
exports.focus = focus;
