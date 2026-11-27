'use strict';

var web = require('../../../web.js');
var solid = require('../../../solid.js');
var lib_atomEnvironment = require('../../atom-environment.js');

var _tmpl$2 = /*#__PURE__*/web.template(`<div>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=solid-select-control>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class=solid-select-placeholder>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class=solid-select-single-value>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<div class=solid-select-multi-value><span></span><button type=button class=solid-select-multi-value-remove>⨯`),
  _tmpl$7 = /*#__PURE__*/web.template(`<input class=solid-select-input type=text tabindex=0 autocomplete=off autocapitalize=none autocorrect=off size=1>`),
  _tmpl$8 = /*#__PURE__*/web.template(`<div class=solid-select-list>`),
  _tmpl$9 = /*#__PURE__*/web.template(`<div class=solid-select-list-placeholder>`),
  _tmpl$0 = /*#__PURE__*/web.template(`<div class=solid-select-option>`);
var createSelect = props => {
  const config = solid.mergeProps({
    multiple: false,
    disabled: false,
    optionToValue: option => option,
    isOptionDisabled: option => false
  }, props);
  const parseValue = value2 => {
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
  const setValue = value2 => _setValue(parseValue(value2));
  const clearValue = () => _setValue([]);
  const hasValue = () => !!(config.multiple ? value().length : value());
  solid.createEffect(solid.on(_value, () => config.onChange?.(value()), {
    defer: true
  }));
  const [inputValue, setInputValue] = solid.createSignal("");
  const clearInputValue = () => setInputValue("");
  const hasInputValue = () => !!inputValue().length;
  solid.createEffect(solid.on(inputValue, inputValue2 => config.onInput?.(inputValue2), {
    defer: true
  }));
  solid.createEffect(solid.on(inputValue, inputValue2 => {
    if (inputValue2 && !isOpen()) {
      setIsOpen(true);
    }
  }, {
    defer: true
  }));
  const options = typeof config.options === "function" ? solid.createMemo(() => config.options(inputValue()), config.options(inputValue())) : () => config.options;
  const optionsCount = () => options().length;
  const pickOption = option => {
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
  const isOptionFocused = option => option === focusedOption();
  const focusOption = direction => {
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
  solid.createEffect(solid.on(options, options2 => {
    if (isOpen()) setFocusedOptionIndex(Math.min(0, options2.length - 1));
  }, {
    defer: true
  }));
  solid.createEffect(solid.on(() => config.disabled, isDisabled => {
    if (isDisabled && isOpen()) {
      setIsOpen(false);
    }
  }));
  solid.createEffect(solid.on(isOpen, isOpen2 => {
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
  solid.createEffect(solid.on(focusedOptionIndex, focusedOptionIndex2 => {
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
  const onMouseDown = event => event.preventDefault();
  const onClick = event => {
    if (!config.disabled && !hasInputValue()) toggleOpen();
  };
  const onInput = event => {
    setInputValue(event.target.value);
  };
  const onKeyDown = event => {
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
var SelectContext = solid.createContext();
var useSelect = () => {
  const context = solid.useContext(SelectContext);
  if (!context) throw new Error("No SelectContext found in ancestry.");
  return context;
};
var Select$1 = props => {
  const [selectProps, local] = solid.splitProps(solid.mergeProps({
    format: (data, type) => data,
    placeholder: "Select...",
    readonly: typeof props.options !== "function",
    loading: false,
    loadingPlaceholder: "Loading...",
    emptyPlaceholder: "No options"
  }, props), ["options", "optionToValue", "isOptionDisabled", "multiple", "disabled", "onInput", "onChange"]);
  const select = createSelect(selectProps);
  solid.createEffect(solid.on(() => local.initialValue, value => value !== void 0 && select.setValue(value)));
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
var Container = props => {
  const select = useSelect();
  return (() => {
    var _el$2 = _tmpl$2();
    _el$2.addEventListener("mousedown", event => {
      select.onMouseDown(event);
      event.currentTarget.getElementsByTagName("input")[0].focus();
    });
    web.addEventListener(_el$2, "focusout", select.onFocusOut);
    web.addEventListener(_el$2, "focusin", select.onFocusIn);
    web.insert(_el$2, () => props.children);
    solid.createRenderEffect(_p$ => {
      var _v$ = `solid-select-container ${props.class !== void 0 ? props.class : ""}`,
        _v$2 = select.disabled;
      _v$ !== _p$.e && web.className(_el$2, _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$2, "data-disabled", _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$2;
  })();
};
var Control = props => {
  const select = useSelect();
  const removeValue = index => {
    const value = select.value();
    select.setValue([...value.slice(0, index), ...value.slice(index + 1)]);
  };
  return (() => {
    var _el$3 = _tmpl$3();
    web.addEventListener(_el$3, "click", select.onClick);
    web.insert(_el$3, solid.createComponent(solid.Show, {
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
    web.insert(_el$3, solid.createComponent(solid.Show, {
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
    web.insert(_el$3, solid.createComponent(solid.Show, {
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
    web.insert(_el$3, solid.createComponent(Input, {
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
    solid.createRenderEffect(_p$ => {
      var _v$3 = select.multiple,
        _v$4 = select.hasValue(),
        _v$5 = select.disabled;
      _v$3 !== _p$.e && web.setAttribute(_el$3, "data-multiple", _p$.e = _v$3);
      _v$4 !== _p$.t && web.setAttribute(_el$3, "data-has-value", _p$.t = _v$4);
      _v$5 !== _p$.a && web.setAttribute(_el$3, "data-disabled", _p$.a = _v$5);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$3;
  })();
};
var Placeholder = props => {
  return (() => {
    var _el$4 = _tmpl$4();
    web.insert(_el$4, () => props.children);
    return _el$4;
  })();
};
var SingleValue = props => {
  return (() => {
    var _el$5 = _tmpl$5();
    web.insert(_el$5, () => props.children);
    return _el$5;
  })();
};
var MultiValue = props => {
  useSelect();
  return (() => {
    var _el$6 = _tmpl$6(),
      _el$7 = _el$6.firstChild,
      _el$8 = _el$7.nextSibling;
    web.insert(_el$7, () => props.children);
    _el$8.addEventListener("click", event => {
      event.stopPropagation();
      props.onRemove();
    });
    return _el$6;
  })();
};
var Input = props => {
  const select = useSelect();
  return (() => {
    var _el$9 = _tmpl$7();
    _el$9.addEventListener("mousedown", event => {
      event.stopPropagation();
    });
    _el$9.addEventListener("keydown", event => {
      select.onKeyDown(event);
      if (!event.defaultPrevented) {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          event.target.blur();
        }
      }
    });
    web.addEventListener(_el$9, "input", select.onInput);
    var _ref$3 = props.ref;
    typeof _ref$3 === "function" ? web.use(_ref$3, _el$9) : props.ref = _el$9;
    solid.createRenderEffect(_p$ => {
      var _v$6 = props.id,
        _v$7 = props.name,
        _v$8 = select.multiple,
        _v$9 = select.isActive(),
        _v$0 = props.autofocus,
        _v$1 = props.readonly,
        _v$10 = select.disabled;
      _v$6 !== _p$.e && web.setAttribute(_el$9, "id", _p$.e = _v$6);
      _v$7 !== _p$.t && web.setAttribute(_el$9, "name", _p$.t = _v$7);
      _v$8 !== _p$.a && web.setAttribute(_el$9, "data-multiple", _p$.a = _v$8);
      _v$9 !== _p$.o && web.setAttribute(_el$9, "data-is-active", _p$.o = _v$9);
      _v$0 !== _p$.i && (_el$9.autofocus = _p$.i = _v$0);
      _v$1 !== _p$.n && (_el$9.readOnly = _p$.n = _v$1);
      _v$10 !== _p$.s && (_el$9.disabled = _p$.s = _v$10);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined,
      s: undefined
    });
    solid.createRenderEffect(() => _el$9.value = select.inputValue());
    return _el$9;
  })();
};
var List = props => {
  const select = useSelect();
  return solid.createComponent(solid.Show, {
    get when() {
      return select.isOpen();
    },
    get children() {
      var _el$0 = _tmpl$8();
      web.insert(_el$0, solid.createComponent(solid.Show, {
        get when() {
          return !props.loading;
        },
        get fallback() {
          return (() => {
            var _el$1 = _tmpl$9();
            web.insert(_el$1, () => props.loadingPlaceholder);
            return _el$1;
          })();
        },
        get children() {
          return solid.createComponent(solid.For, {
            get each() {
              return select.options();
            },
            get fallback() {
              return (() => {
                var _el$10 = _tmpl$9();
                web.insert(_el$10, () => props.emptyPlaceholder);
                return _el$10;
              })();
            },
            children: option => solid.createComponent(Option, {
              option: option,
              get children() {
                return props.format(option, "option");
              }
            })
          });
        }
      }));
      return _el$0;
    }
  });
};
var Option = props => {
  const select = useSelect();
  const scrollIntoViewOnFocus = element => {
    solid.createEffect(() => {
      if (select.isOptionFocused(props.option)) {
        element.scrollIntoView({
          block: "nearest"
        });
      }
    });
  };
  return (() => {
    var _el$11 = _tmpl$0();
    _el$11.addEventListener("click", () => select.pickOption(props.option));
    web.use(scrollIntoViewOnFocus, _el$11);
    web.insert(_el$11, () => props.children);
    solid.createRenderEffect(_p$ => {
      var _v$11 = select.isOptionDisabled(props.option),
        _v$12 = select.isOptionFocused(props.option);
      _v$11 !== _p$.e && web.setAttribute(_el$11, "data-disabled", _p$.e = _v$11);
      _v$12 !== _p$.t && web.setAttribute(_el$11, "data-focused", _p$.t = _v$12);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$11;
  })();
};

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-Select>`);
/**
 * `solid-select`'s `Select`, adapted to Pulsar's keymap.
 *
 * While the option list is open, `solid-select` handles its keys itself and
 * stops them, so Pulsar's bindings for those keys (like `tab` →
 * `core:focus-next`) don't also fire. But once the list is closed, it treats
 * Escape as "blur the input," which drops focus to `<body>`. Here, Escape on
 * a closed list goes to Pulsar's keymap instead, as it would from any other
 * field: by default it dispatches `core:cancel` (which, e.g., cancels a
 * dialog), and focus stays where it is unless a handler moves it.
 */
function Select(props) {
  const {
    keymaps
  } = lib_atomEnvironment.useAtom();
  let wrapper;
  const interceptEscape = event => {
    if (event.key !== 'Escape') return;
    // Open: let `solid-select` close the list.
    if (wrapper?.querySelector('.solid-select-list')) return;
    // Closed: keep the event from `solid-select`, and resolve it as Pulsar
    // would have.
    event.stopPropagation();
    keymaps.handleKeyboardEvent(event);
  };
  solid.onMount(() => {
    // Capture phase, so this runs before `solid-select`'s own handler on the
    // input.
    wrapper?.addEventListener('keydown', interceptEscape, true);
    solid.onCleanup(() => wrapper?.removeEventListener('keydown', interceptEscape, true));
  });
  return (() => {
    var _el$ = _tmpl$();
    var _ref$ = wrapper;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : wrapper = _el$;
    _el$.style.setProperty("display", "contents");
    web.insert(_el$, solid.createComponent(Select$1, props));
    return _el$;
  })();
}

module.exports = Select;
