// @ts-ignore
import remote from '@electron/remote';
import { TextEditor } from 'atom';
import { createSignal, mergeProps, Show } from 'solid-js';

import Decoration from '../atom/decoration';
import { useMenuFactory } from '../atom/menu-context';
import Octicon from '../atom/octicon';

import Conflict from '../models/conflicts/conflict';
import Side from '../models/conflicts/side';
import { BASE, OURS, THEIRS } from '../models/conflicts/source';
import { Source } from '../models/conflicts/source';

import { EMPTY_FUNCTION } from '../helpers';

interface ConflictSideProps {
  side: Side;
  editor: TextEditor;

  resolveAsSequence(sequence: Source[]): void;
  revert(side: Side): void;
  showResolveMenu(event: Event): void;
}

function ConflictSide(props: ConflictSideProps) {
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
  const showResolveMenu = (event: Event) => props.showResolveMenu(event);

  return (
    <div>
      <Decoration
        editor={props.editor}
        decorable={props.side.getBannerMarker()}
        type="line"
        class={props.side.getBannerCSSClass()}
      />
      {props.side.isBannerModified() || (
        <Decoration
          editor={props.editor}
          decorable={props.side.getBannerMarker()}
          type="line"
          class="github-ConflictUnmodifiedBanner"
        />
      )}
      <Decoration
        editor={props.editor}
        decorable={props.side.getMarker()}
        type="line"
        class={props.side.getLineCSSClass()}
      />
      <Decoration
        editor={props.editor}
        decorable={props.side.getBlockMarker()}
        type="block"
        position={props.side.getBlockPosition()}
      >
        <div class={props.side.getBlockCSSClasses()}>
          <span class="github-ResolutionControls">
            <button class="btn btn-sm inline-block" onClick={useSide}>
              Use me
            </button>
            <Show
              when={props.side.isModified() || props.side.isBannerModified()}
            >
              <button class="btn btn-sm inline-block" onClick={revert}>
                Revert
              </button>
            </Show>
            <Octicon
              icon="ellipses"
              class="inline-block"
              onClick={showResolveMenu}
            />
          </span>
          <span class="github-SideDescription">{source().toUIString()}</span>
        </div>
      </Decoration>
    </div>
  );
}

interface ConflictControllerProps {
  editor: TextEditor;
  conflict: Conflict;

  resolveAsSequence?(sequence: Source[]): void;
  dismiss?(): void;
}

export default function ConflictController(rawProps: ConflictControllerProps) {
  let props = mergeProps(
    {
      resolveAsSequence: EMPTY_FUNCTION,
      dismiss: EMPTY_FUNCTION
    },
    rawProps
  );

  const [chosenSide, setChosenSide] = createSignal(
    props.conflict.getChosenSide()
  );

  const resolveAsSequence = (sources: Source[]) => {
    props.resolveAsSequence(sources);
    setChosenSide(props.conflict.getChosenSide());
  };

  const revert = (side: Side) => {
    if (side.isModified()) side.revert();
    if (side.isBannerModified()) side.revertBanner();
  };

  const menuFactory = useMenuFactory();

  const showResolveMenu = (event: Event) => {
    event.preventDefault();

    const menu = menuFactory.createMenu();

    menu.append(
      menuFactory.createMenuItem({
        label: 'Resolve as Ours',
        click: () => resolveAsSequence([OURS])
      })
    );

    if (props.conflict.getSide(BASE)) {
      menu.append(
        menuFactory.createMenuItem({
          label: 'Resolve as Base',
          click: () => resolveAsSequence([BASE])
        })
      );
    }

    menu.append(
      menuFactory.createMenuItem({
        label: 'Resolve as Theirs',
        click: () => resolveAsSequence([THEIRS])
      })
    );

    menu.append(menuFactory.createMenuItem({ type: 'separator' }));

    menu.append(
      menuFactory.createMenuItem({
        label: 'Resolve as Ours Then Theirs',
        click: () => resolveAsSequence([OURS, THEIRS])
      })
    );
    menu.append(
      menuFactory.createMenuItem({
        label: 'Resolve as Theirs Then Ours',
        click: () => resolveAsSequence([THEIRS, OURS])
      })
    );

    menu.append(menuFactory.createMenuItem({ type: 'separator' }));

    menu.append(
      menuFactory.createMenuItem({
        label: 'Dismiss',
        click: props.dismiss
      })
    );

    menu.popup({ window: remote.getCurrentWindow() });
  };

  const ours = () => (chosenSide() ? null : props.conflict.getSide(OURS));
  const base = () => (chosenSide() ? null : props.conflict.getSide(BASE));
  const theirs = () => (chosenSide() ? null : props.conflict.getSide(THEIRS));

  return (
    <>
      {/*
        When a side has not yet been chosen, both `ours` and `theirs` should
        exist.
      */}
      <Show when={!chosenSide()}>
        <div>
          <ConflictSide
            side={ours()!}
            editor={props.editor}
            resolveAsSequence={resolveAsSequence}
            revert={revert}
            showResolveMenu={showResolveMenu}
          />
          <Show when={base()}>
            <ConflictSide
              side={base()!}
              editor={props.editor}
              resolveAsSequence={resolveAsSequence}
              revert={revert}
              showResolveMenu={showResolveMenu}
            />
          </Show>
          <Decoration
            editor={props.editor}
            decorable={props.conflict.getSeparator().getMarker()}
            type="line"
            class="github-ConflictSeparator"
          />
          <ConflictSide
            side={theirs()!}
            editor={props.editor}
            resolveAsSequence={resolveAsSequence}
            revert={revert}
            showResolveMenu={showResolveMenu}
          />
        </div>
      </Show>
      {/* The opposite case — when a side has been chosen. */}
      <Show when={!!chosenSide()}>
        <Show when={!chosenSide()!.isEmpty()}>
          <Decoration
            editor={props.editor}
            decorable={chosenSide()!.getMarker()}
            type="line"
            class="github-ResolvedLines"
          />
        </Show>
      </Show>
    </>
  );
}
