'use strict';

var web = require('../../web.js');
var compareSets = require('../../compare-sets.js');
var eventKit = require('../../event-kit.js');
var solid = require('../../solid.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_models_conflicts_conflict = require('../models/conflicts/conflict.js');
var lib_models_conflicts_source = require('../models/conflicts/source.js');
var lib_packageConfig = require('../package-config.js');
var lib_controllers_conflictController = require('./conflict-controller.js');
require('../../_commonjsHelpers.js');
require('../atom-environment.js');
require('../models/conflicts/banner.js');
require('../models/conflicts/marker-tools.js');
require('../models/conflicts/parser/index.js');
require('../models/conflicts/position.js');
require('../models/conflicts/parser/noop-visitor.js');
require('../models/conflicts/parser/adapter.js');
require('../models/conflicts/separator.js');
require('../models/conflicts/side.js');
require('../../package-json.js');
require('@electron/remote');
require('../atom/decoration.js');
require('../../index2.js');
require('../atom/atom-text-editor.js');
require('atom');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../../marker.js');
require('../atom/menu-context.js');
require('../atom/octicon.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div>`);
function EditorConflictController(props) {
  const layer = props.editor.getDefaultMarkerLayer();
  const [conflicts, setConflicts] = solid.createSignal(new Set(lib_models_conflicts_conflict.default.allFromEditor(props.editor, layer, props.isRebase)));
  const subs = new eventKit.eventKitExports.CompositeDisposable();
  solid.onCleanup(() => subs?.dispose());
  solid.onMount(() => {
    const buffer = props.editor.getBuffer();
    subs.add(props.editor.onDidDestroy(() => {
      props.refreshResolutionProgress(props.editor.getPath());
    }), buffer.onDidReload(() => reparseConflicts()));
    scrollToFirstConflict();
  });
  const getCurrentConflicts = () => {
    const cursorPositions = props.editor.getCursorBufferPositions();
    cursorPositions.sort((a, b) => a.compare(b));
    const cursorIterator = cursorPositions[Symbol.iterator]();
    const conflictIterator = conflicts().keys();
    let currentCursor = cursorIterator.next();
    let currentConflict = conflictIterator.next();
    const activeConflicts = [];
    while (!currentCursor.done && !currentConflict.done) {
      // Advance currentCursor to the first cursor beyond the earliest conflict.
      const earliestConflictPosition = currentConflict.value.getRange().start;
      while (!currentCursor.done && currentCursor.value.isLessThan(earliestConflictPosition)) {
        currentCursor = cursorIterator.next();
      }
      // Advance `currentConflict` until the first conflict that begins at a
      // position after the current cursor. Compare each to the current cursor,
      // and add it to `activeConflicts` if it contains it.
      while (!currentConflict.done && !currentCursor.done && currentConflict.value.getRange().start.isLessThan(currentCursor.value)) {
        if (currentConflict.value.includesPoint(currentCursor.value)) {
          // Hit; determine which sides of this conflict contain cursors.
          const conflict = currentConflict.value;
          const endPosition = conflict.getRange().end;
          const sides = new Set();
          while (!currentCursor.done && currentCursor.value.isLessThan(endPosition)) {
            const side = conflict.getSideContaining(currentCursor.value);
            if (side) sides.add(side);
            currentCursor = cursorIterator.next();
          }
          activeConflicts.push({
            conflict,
            sides
          });
        }
        currentConflict = conflictIterator.next();
      }
    }
    return activeConflicts;
  };
  const getResolverUsing = sequence => {
    return () => {
      getCurrentConflicts().forEach(match => {
        resolveAsSequence(match.conflict, sequence);
      });
    };
  };
  const resolveAsCurrent = () => {
    getCurrentConflicts().forEach(match => {
      if (match.sides.size === 1) {
        const side = match.sides.keys().next().value;
        if (side) {
          resolveAs(match.conflict, side.getSource());
        }
      }
    });
  };
  const revertConflictModifications = () => {
    getCurrentConflicts().forEach(match => {
      match.sides.forEach(side => {
        if (side.isModified()) side.revert();
        if (side.isBannerModified()) side.revertBanner();
      });
    });
  };
  const dismissCurrent = () => {
    dismissConflicts(getCurrentConflicts().map(match => match.conflict));
  };
  const dismissConflicts = conflicts => {
    setConflicts(prev => {
      let {
        added
      } = compareSets.compareSets(new Set(conflicts), prev);
      return added;
    });
  };
  const resolveAsSequence = (conflict, sources) => {
    const [firstSide, ...restOfSides] = sources.map(source => conflict.getSide(source)).filter(side => !!side);
    const textToAppend = restOfSides.map(side => side.getText()).join('');
    props.editor.transact(() => {
      // Append text from all but the first Side to the first Side. Adjust the following DisplayMarker so that only that
      // Side's marker includes the appended text, not the next one.
      const appendedRange = firstSide.appendText(textToAppend);
      const nextMarker = conflict.markerAfter(firstSide.getPosition());
      if (nextMarker) {
        nextMarker.setTailBufferPosition(appendedRange.end);
      }
      innerResolveAs(conflict, sources[0]);
    });
  };
  const resolveAs = (conflict, source) => {
    props.editor.transact(() => innerResolveAs(conflict, source));
  };
  const innerResolveAs = (conflict, source) => {
    conflict.resolveAs(source);
    if (!conflict.isResolved()) {
      throw new Error('Conflict resolution failed');
    }
    const chosenSide = conflict.getChosenSide();
    if (!chosenSide.isBannerModified()) {
      chosenSide.deleteBanner();
    }
    const separator = conflict.getSeparator();
    if (!separator.isModified()) {
      separator.delete();
    }
    conflict.getUnchosenSides().forEach(side => {
      side.deleteBanner();
      side.delete();
    });
    updateMarkerCount();
  };
  const updateMarkerCount = () => {
    let editorPath = props.editor.getPath();
    if (!editorPath) return;
    props.resolutionProgress.reportMarkerCount(editorPath, Array.from(conflicts(), c => !c.isResolved()).filter(b => b).length);
  };
  const reparseConflicts = () => {
    const newConflicts = new Set(lib_models_conflicts_conflict.default.allFromEditor(props.editor, layer, props.isRebase));
    setConflicts(newConflicts);
  };
  const scrollToFirstConflict = () => {
    let firstConflict = null;
    for (const conflict of conflicts()) {
      if (firstConflict == null || firstConflict.getRange().compare(conflict.getRange()) > 0) {
        firstConflict = conflict;
      }
    }
    if (firstConflict) {
      props.editor.scrollToBufferPosition(firstConflict.getRange().start, {
        center: true
      });
    }
  };
  // Recount whenever the set changes (e.g. a dismissal or a reload).
  // Resolutions don't change the set, so they recount themselves.
  solid.createEffect(solid.on(conflicts, () => updateMarkerCount()));
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return conflicts().size > 0;
      },
      get children() {
        return solid.createComponent(lib_atom_commands.default, {
          get target() {
            return atom.views.getView(props.editor);
          },
          get children() {
            return [solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('resolve-as-ours');
              },
              get callback() {
                return getResolverUsing([lib_models_conflicts_source.OURS]);
              }
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('resolve-as-theirs');
              },
              get callback() {
                return getResolverUsing([lib_models_conflicts_source.THEIRS]);
              }
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('resolve-as-base');
              },
              get callback() {
                return getResolverUsing([lib_models_conflicts_source.BASE]);
              }
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('resolve-as-ours-then-theirs');
              },
              get callback() {
                return getResolverUsing([lib_models_conflicts_source.OURS, lib_models_conflicts_source.THEIRS]);
              }
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('resolve-as-theirs-then-ours');
              },
              get callback() {
                return getResolverUsing([lib_models_conflicts_source.THEIRS, lib_models_conflicts_source.OURS]);
              }
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('resolve-as-current');
              },
              callback: resolveAsCurrent
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('revert-conflict-modifications');
              },
              callback: revertConflictModifications
            }), solid.createComponent(lib_atom_commands.Command, {
              get command() {
                return lib_packageConfig.commandName('dismiss-conflict');
              },
              callback: dismissCurrent
            })];
          }
        });
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return Array.from(conflicts());
      },
      children: conflict => solid.createComponent(lib_controllers_conflictController, {
        get editor() {
          return props.editor;
        },
        conflict: conflict,
        resolveAsSequence: sources => resolveAsSequence(conflict, sources),
        dismiss: () => dismissConflicts([conflict])
      })
    }), null);
    return _el$;
  })();
}

module.exports = EditorConflictController;
