'use strict';

var web = require('../../web.js');
var remote = require('@electron/remote');
var solid = require('../../solid.js');
var lib_atom_decoration = require('../atom/decoration.js');
var lib_atom_menuContext = require('../atom/menu-context.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_models_conflicts_source = require('../models/conflicts/source.js');
var lib_helpers = require('../../helpers.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/atom-text-editor.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../marker.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button class="btn btn-sm inline-block">Revert`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div><span class=github-ResolutionControls><button class="btn btn-sm inline-block">Use me</button></span><span class=github-SideDescription>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div>`);
function ConflictSide(props) {
  let source = () => props.side?.getSource() ?? null;
  const useSide = () => {
    let src = source();
    if (!src) throw new Error('No source present');
    props.resolveAsSequence([src]);
  };
  const revert = () => {
    if (!props.side) {
      throw new Error('No side present');
    }
    props.revert(props.side);
  };
  const showResolveMenu = event => props.showResolveMenu(event);
  return (() => {
    var _el$ = _tmpl$3();
    web.insert(_el$, solid.createComponent(lib_atom_decoration, {
      get editor() {
        return props.editor;
      },
      get decorable() {
        return props.side.getBannerMarker();
      },
      type: "line",
      get ["class"]() {
        return props.side.getBannerCSSClass();
      }
    }), null);
    web.insert(_el$, () => props.side.isBannerModified() || solid.createComponent(lib_atom_decoration, {
      get editor() {
        return props.editor;
      },
      get decorable() {
        return props.side.getBannerMarker();
      },
      type: "line",
      "class": "github-ConflictUnmodifiedBanner"
    }), null);
    web.insert(_el$, solid.createComponent(lib_atom_decoration, {
      get editor() {
        return props.editor;
      },
      get decorable() {
        return props.side.getMarker();
      },
      type: "line",
      get ["class"]() {
        return props.side.getLineCSSClass();
      }
    }), null);
    web.insert(_el$, solid.createComponent(lib_atom_decoration, {
      get editor() {
        return props.editor;
      },
      get decorable() {
        return props.side.getBlockMarker();
      },
      type: "block",
      get position() {
        return props.side.getBlockPosition();
      },
      get children() {
        var _el$2 = _tmpl$2(),
          _el$3 = _el$2.firstChild,
          _el$4 = _el$3.firstChild,
          _el$6 = _el$3.nextSibling;
        _el$4.addEventListener("click", useSide);
        web.insert(_el$3, solid.createComponent(solid.Show, {
          get when() {
            return props.side.isModified() || props.side.isBannerModified();
          },
          get children() {
            var _el$5 = _tmpl$();
            _el$5.addEventListener("click", revert);
            return _el$5;
          }
        }), null);
        web.insert(_el$3, solid.createComponent(lib_atom_octicon, {
          icon: "ellipses",
          "class": "inline-block",
          onClick: showResolveMenu
        }), null);
        web.insert(_el$6, () => source().toUIString());
        solid.createRenderEffect(() => web.className(_el$2, props.side.getBlockCSSClasses()));
        return _el$2;
      }
    }), null);
    return _el$;
  })();
}
function ConflictController(rawProps) {
  let props = solid.mergeProps({
    resolveAsSequence: lib_helpers.EMPTY_FUNCTION,
    dismiss: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  const [chosenSide, setChosenSide] = solid.createSignal(props.conflict.getChosenSide());
  const resolveAsSequence = sources => {
    props.resolveAsSequence(sources);
    setChosenSide(props.conflict.getChosenSide());
  };
  const revert = side => {
    if (side.isModified()) side.revert();
    if (side.isBannerModified()) side.revertBanner();
  };
  const menuFactory = lib_atom_menuContext.useMenuFactory();
  const showResolveMenu = event => {
    event.preventDefault();
    const menu = menuFactory.createMenu();
    menu.append(menuFactory.createMenuItem({
      label: 'Resolve as Ours',
      click: () => resolveAsSequence([lib_models_conflicts_source.OURS])
    }));
    if (props.conflict.getSide(lib_models_conflicts_source.BASE)) {
      menu.append(menuFactory.createMenuItem({
        label: 'Resolve as Base',
        click: () => resolveAsSequence([lib_models_conflicts_source.BASE])
      }));
    }
    menu.append(menuFactory.createMenuItem({
      label: 'Resolve as Theirs',
      click: () => resolveAsSequence([lib_models_conflicts_source.THEIRS])
    }));
    menu.append(menuFactory.createMenuItem({
      type: 'separator'
    }));
    menu.append(menuFactory.createMenuItem({
      label: 'Resolve as Ours Then Theirs',
      click: () => resolveAsSequence([lib_models_conflicts_source.OURS, lib_models_conflicts_source.THEIRS])
    }));
    menu.append(menuFactory.createMenuItem({
      label: 'Resolve as Theirs Then Ours',
      click: () => resolveAsSequence([lib_models_conflicts_source.THEIRS, lib_models_conflicts_source.OURS])
    }));
    menu.append(menuFactory.createMenuItem({
      type: 'separator'
    }));
    menu.append(menuFactory.createMenuItem({
      label: 'Dismiss',
      click: props.dismiss
    }));
    menu.popup({
      window: remote.getCurrentWindow()
    });
  };
  const ours = () => chosenSide() ? null : props.conflict.getSide(lib_models_conflicts_source.OURS);
  const base = () => chosenSide() ? null : props.conflict.getSide(lib_models_conflicts_source.BASE);
  const theirs = () => chosenSide() ? null : props.conflict.getSide(lib_models_conflicts_source.THEIRS);
  return [solid.createComponent(solid.Show, {
    get when() {
      return !chosenSide();
    },
    get children() {
      var _el$7 = _tmpl$3();
      web.insert(_el$7, solid.createComponent(ConflictSide, {
        get side() {
          return ours();
        },
        get editor() {
          return props.editor;
        },
        resolveAsSequence: resolveAsSequence,
        revert: revert,
        showResolveMenu: showResolveMenu
      }), null);
      web.insert(_el$7, solid.createComponent(solid.Show, {
        get when() {
          return base();
        },
        get children() {
          return solid.createComponent(ConflictSide, {
            get side() {
              return base();
            },
            get editor() {
              return props.editor;
            },
            resolveAsSequence: resolveAsSequence,
            revert: revert,
            showResolveMenu: showResolveMenu
          });
        }
      }), null);
      web.insert(_el$7, solid.createComponent(lib_atom_decoration, {
        get editor() {
          return props.editor;
        },
        get decorable() {
          return props.conflict.getSeparator().getMarker();
        },
        type: "line",
        "class": "github-ConflictSeparator"
      }), null);
      web.insert(_el$7, solid.createComponent(ConflictSide, {
        get side() {
          return theirs();
        },
        get editor() {
          return props.editor;
        },
        resolveAsSequence: resolveAsSequence,
        revert: revert,
        showResolveMenu: showResolveMenu
      }), null);
      return _el$7;
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return !!chosenSide();
    },
    get children() {
      return solid.createComponent(solid.Show, {
        get when() {
          return !chosenSide().isEmpty();
        },
        get children() {
          return solid.createComponent(lib_atom_decoration, {
            get editor() {
              return props.editor;
            },
            get decorable() {
              return chosenSide().getMarker();
            },
            type: "line",
            "class": "github-ResolvedLines"
          });
        }
      });
    }
  })];
}

module.exports = ConflictController;
