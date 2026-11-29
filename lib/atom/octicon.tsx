import classnames from 'classnames';
import { JSX, Show, splitProps } from 'solid-js';

type OcticonName = string;
// `element` is a function so each icon creates its own nodes: a JSX value
// here would be a single DOM node, which every icon would fight over.
type SVGBundle = { viewBox: string; element: () => JSX.Element };

// For any Octicons that must be rendered as SVGs instead of within an icon
// font.
const SVG: Record<OcticonName, SVGBundle> = {
  unlock: {
    viewBox: '0 0 24 16',
    element: () => (
      <path
        fill-rule="evenodd"
        d="m 13.4,13 h -1 v -1 h 1 z m 6,-7 h 1 c 0.55,0 1,0.45 1,1 v 7 c 0,0.55 -0.45,1 -1,1 h -10 c -0.55,0 -1,-0.45 -1,-1 V 7 c 0,-0.55 0.45,-1 1,-1 h 1 V 4.085901 C 11.4,2.1862908 9.8780193,2.4095693 8.904902,2.4143325 8.0404588,2.4185637 6.3689542,2.1882296 6.3689542,4.085901 V 7.4918301 L 4.2521568,7.4509801 4.2930068,4.045051 C 4.3176792,1.987953 5.080245,-0.02206145 8.792353,-0.03403364 13.536238,-0.0493335 13.21,3.1688541 13.21,4.085901 V 6 h -0.01 4.41 m 2.79,1 h -9 v 7 h 9 z m -7,1 h -1 v 1 h 1 z m 0,2 h -1 v 1 h 1 z"
      />
    )
  }
};

/**
 * Props accepted by the {@link Octicon} component. In addition to those
 * listed, all attributes valid on a `span` element are also accepted.
 */
type OcticonProps = JSX.HTMLAttributes<HTMLSpanElement> & {
  /** The name of the icon to use. Do not prepend `icon-`. */
  icon: string;
  /** Any additional class names you wish to add to the element. */
  class?: string;
};

/**
 * Render an Octicon.
 */
export default function Octicon(props: OcticonProps) {
  let [local, others] = splitProps(props, ['icon', 'class', 'onClick']);
  // `onClick` is attached with `on:click`, not passed in the spread: Solid's
  // runtime delegates spread event handlers to the document regardless of the
  // build's `delegateEvents` setting, so a parent's own click handler would
  // run first and `stopPropagation()` here would come too late.
  const onClick = () => local.onClick as EventListener | undefined;

  const svgContent = () => SVG[local.icon];

  const classNames = () =>
    classnames('icon', local.class, {
      [`icon-${local.icon ?? ''}`]: !!local.icon
    });

  return (
    <>
      <Show
        when={svgContent()}
        fallback={
          <span {...others} class={classNames()} on:click={onClick()} />
        }
      >
        {(svg) => (
          <span {...others} class={classNames()} on:click={onClick()}>
            <svg viewBox={svg().viewBox} xmlns="http://www.w3.org/2000/svg">
              {svg().element()}
            </svg>
          </span>
        )}
      </Show>
    </>
  );
}
