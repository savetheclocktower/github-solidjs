import { createSignal, mergeProps, Show } from 'solid-js';
// @ts-ignore
import { remote } from 'electron';
const { Menu, MenuItem } = remote;

import { EMPTY_FUNCTION } from '../helpers';

import { OURS, BASE, THEIRS } from '../models/conflicts/source';
import Decoration from '../atom/decoration';
import Octicon from '../atom/octicon';

// side: ReturnType<ConflictControllerProps['conflict']['getSide']>
// editor: TextEditor
// resolveAsSequence: function
// revert: function
// showResolveMenu: function
function ConflictSide(props) {

  let source = () => props.side.getSource();
  const useSide = () => props.resolveAsSequence([source()]);
  const revert = () => props.revert(props.side);
  const showResolveMenu = () => props.showResolveMenu();

  return (
    <div>
      <Decoration
        key={props.side.banner.marker.id}
        editor={props.editor}
        decorable={props.side.getBannerMarker()}
        type="line"
        class={props.side.getBannerCSSClass()}
      />
      {props.side.isBannerModified() ||
        <Decoration
          key={'banner-modified-' + props.side.banner.marker.id}
          editor={props.editor}
          decorable={props.side.getBannerMarker()}
          type="line"
          class="github-ConflictUnmodifiedBanner"
        />
      }
      <Decoration
        key={props.side.marker.id}
        editor={props.editor}
        decorable={props.side.getMarker()}
        type="line"
        class={props.side.getLineCSSClass()}
      />
      <Decoration
        key={'block-' + props.side.marker.id}
        editor={props.editor}
        decorable={props.side.getBlockMarker()}
        type="block"
        position={props.side.getBlockPosition()}>
        <div class={props.side.getBlockCSSClasses()}>
          <span class="github-ResolutionControls">
            <button class="btn btn-sm inline-block" onClick={useSide}>
              Use me
            </button>
            <Show when={props.side.isModified() || props.side.isBannerModified()}>
              <button class="btn btn-sm inline-block" onClick={revert}>
                Revert
              </button>
            </Show>
            <Octicon icon="ellipses" class="inline-block" onClick={showResolveMenu} />
          </span>
          <span class="github-SideDescription">{source().toUIString()}</span>
        </div>
      </Decoration>
    </div>
  );

}


// editor: PropTypes.object.isRequired,
// conflict: PropTypes.object.isRequired,
// resolveAsSequence: PropTypes.func,
// dismiss: PropTypes.func,
export default function ConflictController(rawProps) {
  let props = mergeProps({
    resolveAsSequence: EMPTY_FUNCTION,
    dismiss: EMPTY_FUNCTION
  }, rawProps);

  const [chosenSide, setChosenSide] = createSignal(props.conflict.getChosenSide());

  const resolveAsSequence = (sources) => {
    props.resolveAsSequence(sources);
    setChosenSide(props.conflict.getChosenSide());
  };

  const revert = (side) => {
    if (side.isModified()) side.revert();
    if (side.isBannerModified()) side.revertBanner();
  };

  const showResolveMenu = (event) => {
    event.preventDefault();

    const menu = new Menu();

    menu.append(new MenuItem({
      label: 'Resolve as Ours',
      click: () => resolveAsSequence([OURS])
    }));

    if (props.conflict.getSide(BASE)) {
      menu.append(new MenuItem({
        label: 'Resolve as Base',
        click: () => resolveAsSequence([BASE])
      }));
    }

    menu.append(new MenuItem({
      label: 'Resolve as Theirs',
      click: () => resolveAsSequence([THEIRS])
    }));

    menu.append(new MenuItem({ type: 'separator' }));

    menu.append(new MenuItem({
      label: 'Resolve as Ours Then Theirs',
      click: () => resolveAsSequence([OURS, THEIRS])
    }));
    menu.append(new MenuItem({
      label: 'Resolve as Theirs Then Ours',
      click: () => resolveAsSequence([THEIRS, OURS])
    }));

    menu.append(new MenuItem({ type: 'separator' }));

    menu.append(new MenuItem({
      label: 'Dismiss',
      click: props.dismiss
    }));

    menu.popup(remote.getCurrentWindow());
  };

  const ours = () => chosenSide() ? null : props.conflict.getSide(OURS);
  const base = () => chosenSide() ? null : props.conflict.getSide(BASE);
  const theirs = () => chosenSide() ? null : props.conflict.getSide(THEIRS);

  return (
    <>
      <Show when={!chosenSide()}>
        <div>
          <ConflictSide
            side={ours()}
            editor={props.editor}
            resolveAsSequence={resolveAsSequence}
            revert={revert}
            showResolveMenu={showResolveMenu}
          />
          <Show when={base()}>
            <ConflictSide
              side={base()}
              editor={props.editor}
              resolveAsSequence={resolveAsSequence}
              revert={revert}
              showResolveMenu={showResolveMenu}
            />
          </Show>
          <ConflictSide
            side={theirs()}
            editor={props.editor}
            resolveAsSequence={resolveAsSequence}
            revert={revert}
            showResolveMenu={showResolveMenu}
          />
        </div>
      </Show>
      <Show when={!chosenSide().isEmpty()}>
        <Decoration
          editor={props.editor}
          decorable={chosenSide().getMarker()}
          type="line"
          class="github-ResolvedLines"
        />
      </Show>
    </>
  );
}
