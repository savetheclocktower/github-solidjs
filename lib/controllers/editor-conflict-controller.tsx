import { TextEditor } from 'atom';
import compareSets from 'compare-sets';
import { CompositeDisposable } from 'event-kit';
import {
  createEffect,
  createSignal,
  For,
  on,
  onCleanup,
  onMount,
  Show
} from 'solid-js';

import Commands, { Command } from '../atom/commands';

import Conflict from '../models/conflicts/conflict';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import Side from '../models/conflicts/side';
import { BASE, OURS, Source, THEIRS } from '../models/conflicts/source';

import { commandName } from '../package-config';

import ConflictController from './conflict-controller';

interface EditorConflictControllerProps {
  editor: TextEditor;

  resolutionProgress: ResolutionProgress;
  isRebase: boolean;
  refreshResolutionProgress(filePath?: string): void;
}

export default function EditorConflictController(
  props: EditorConflictControllerProps
) {
  const layer = props.editor.getDefaultMarkerLayer();

  const [conflicts, setConflicts] = createSignal(
    new Set(Conflict.allFromEditor(props.editor, layer, props.isRebase))
  );

  const subs = new CompositeDisposable();
  onCleanup(() => subs?.dispose());

  onMount(() => {
    const buffer = props.editor.getBuffer();
    subs.add(
      props.editor.onDidDestroy(() => {
        props.refreshResolutionProgress(props.editor.getPath());
      }),
      buffer.onDidReload(() => reparseConflicts())
    );
    scrollToFirstConflict();
  });

  const getCurrentConflicts = () => {
    const cursorPositions = props.editor.getCursorBufferPositions();
    cursorPositions.sort((a, b) => a.compare(b));

    const cursorIterator = cursorPositions[Symbol.iterator]();
    const conflictIterator = conflicts().keys();

    let currentCursor = cursorIterator.next();
    let currentConflict = conflictIterator.next();
    const activeConflicts: Array<{ conflict: Conflict; sides: Set<Side> }> = [];

    while (!currentCursor.done && !currentConflict.done) {
      // Advance currentCursor to the first cursor beyond the earliest conflict.
      const earliestConflictPosition = currentConflict.value.getRange().start;
      while (
        !currentCursor.done &&
        currentCursor.value.isLessThan(earliestConflictPosition)
      ) {
        currentCursor = cursorIterator.next();
      }

      // Advance `currentConflict` until the first conflict that begins at a
      // position after the current cursor. Compare each to the current cursor,
      // and add it to `activeConflicts` if it contains it.
      while (
        !currentConflict.done &&
        !currentCursor.done &&
        currentConflict.value.getRange().start.isLessThan(currentCursor.value)
      ) {
        if (currentConflict.value.includesPoint(currentCursor.value)) {
          // Hit; determine which sides of this conflict contain cursors.
          const conflict = currentConflict.value;
          const endPosition = conflict.getRange().end;
          const sides = new Set<Side>();
          while (
            !currentCursor.done &&
            currentCursor.value.isLessThan(endPosition)
          ) {
            const side = conflict.getSideContaining(currentCursor.value);
            if (side) sides.add(side);
            currentCursor = cursorIterator.next();
          }

          activeConflicts.push({ conflict, sides });
        }

        currentConflict = conflictIterator.next();
      }
    }

    return activeConflicts;
  };

  const getResolverUsing = (sequence: Source[]) => {
    return () => {
      getCurrentConflicts().forEach((match) => {
        resolveAsSequence(match.conflict, sequence);
      });
    };
  };

  const resolveAsCurrent = () => {
    getCurrentConflicts().forEach((match) => {
      if (match.sides.size === 1) {
        const side = match.sides.keys().next().value;
        if (side) {
          resolveAs(match.conflict, side.getSource());
        }
      }
    });
  };

  const revertConflictModifications = () => {
    getCurrentConflicts().forEach((match) => {
      match.sides.forEach((side) => {
        if (side.isModified()) side.revert();
        if (side.isBannerModified()) side.revertBanner();
      });
    });
  };

  const dismissCurrent = () => {
    dismissConflicts(getCurrentConflicts().map((match) => match.conflict));
  };

  const dismissConflicts = (conflicts: Conflict[]) => {
    setConflicts((prev) => {
      let { added } = compareSets(new Set(conflicts), prev);
      return added;
    });
  };

  const resolveAsSequence = (conflict: Conflict, sources: Source[]) => {
    const [firstSide, ...restOfSides] = sources
      .map((source) => conflict.getSide(source))
      .filter((side) => !!side);

    const textToAppend = restOfSides.map((side) => side.getText()).join('');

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

  const resolveAs = (conflict: Conflict, source: Source) => {
    props.editor.transact(() => innerResolveAs(conflict, source));
  };

  const innerResolveAs = (conflict: Conflict, source: Source) => {
    conflict.resolveAs(source);

    if (!conflict.isResolved()) {
      throw new Error('Conflict resolution failed');
    }

    const chosenSide = conflict.getChosenSide()!;
    if (!chosenSide.isBannerModified()) {
      chosenSide.deleteBanner();
    }

    const separator = conflict.getSeparator();
    if (!separator.isModified()) {
      separator.delete();
    }

    conflict.getUnchosenSides().forEach((side) => {
      side.deleteBanner();
      side.delete();
    });

    updateMarkerCount();
  };

  const updateMarkerCount = () => {
    let editorPath = props.editor.getPath();
    if (!editorPath) return;
    props.resolutionProgress.reportMarkerCount(
      editorPath,
      Array.from(conflicts(), (c) => !c.isResolved()).filter((b) => b).length
    );
  };

  const reparseConflicts = () => {
    const newConflicts = new Set(
      Conflict.allFromEditor(props.editor, layer, props.isRebase)
    );
    setConflicts(newConflicts);
  };

  const scrollToFirstConflict = () => {
    let firstConflict = null;
    for (const conflict of conflicts()) {
      if (
        firstConflict == null ||
        firstConflict.getRange().compare(conflict.getRange()) > 0
      ) {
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
  createEffect(on(conflicts, () => updateMarkerCount()));

  return (
    <div>
      <Show when={conflicts().size > 0}>
        {/* Only this editor; each conflicted editor has its own controller. */}
        <Commands target={atom.views.getView(props.editor)}>
          <Command
            command={commandName('resolve-as-ours')}
            callback={getResolverUsing([OURS])}
          />
          <Command
            command={commandName('resolve-as-theirs')}
            callback={getResolverUsing([THEIRS])}
          />
          <Command
            command={commandName('resolve-as-base')}
            callback={getResolverUsing([BASE])}
          />
          <Command
            command={commandName('resolve-as-ours-then-theirs')}
            callback={getResolverUsing([OURS, THEIRS])}
          />
          <Command
            command={commandName('resolve-as-theirs-then-ours')}
            callback={getResolverUsing([THEIRS, OURS])}
          />
          <Command
            command={commandName('resolve-as-current')}
            callback={resolveAsCurrent}
          />
          <Command
            command={commandName('revert-conflict-modifications')}
            callback={revertConflictModifications}
          />
          <Command
            command={commandName('dismiss-conflict')}
            callback={dismissCurrent}
          />
        </Commands>
      </Show>
      <For each={Array.from(conflicts())}>
        {(conflict) => (
          <ConflictController
            editor={props.editor}
            conflict={conflict}
            resolveAsSequence={(sources) =>
              resolveAsSequence(conflict, sources)
            }
            dismiss={() => dismissConflicts([conflict])}
          />
        )}
      </For>
    </div>
  );
}
