import cx from 'classnames';
import { JSX, mergeProps, splitProps } from 'solid-js';

interface ExtraButtonProps {
  /** Any class names to add in addition to the defaults. */
  class?: string;
  /** The name of the icon to apply to the button. */
  icon?: string;
  /** Content to render within the button. */
  children?: JSX.Element;
  /** The size of the button. Defaults to `md`. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

/**
 * Props to pass to a `Button` component. Any attribute that is valid for a
 * `button` element may be provided in addition to the props defined in
 * {@link ExtraButtonProps}.
 */
export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> &
  ExtraButtonProps;

const EXTRA_BUTTON_PROPS: Array<keyof ExtraButtonProps> = [
  'class',
  'icon',
  'children',
  'size'
];

/**
 * Construct a button.
 */
export default function Button(rawProps: ButtonProps) {
  let props = mergeProps(
    {
      icon: null,
      size: 'md'
    },
    rawProps
  );

  let [_, local, buttonProps] = splitProps(props, EXTRA_BUTTON_PROPS, [
    'onClick'
  ]);
  // `onClick` is attached with `on:click`, not passed in the spread: Solid's
  // runtime delegates spread event handlers to the document regardless of the
  // build's `delegateEvents` setting, so a parent's own click handler would
  // run first and `stopPropagation()` in a handler would come too late.

  let classNames = () =>
    cx('btn', props.class, {
      icon: !!props.icon,
      [`icon-${props.icon}`]: !!props.icon,
      [`btn-${props.size}`]: !!props.size && props.size !== 'md'
    });

  return (
    <button
      type="button"
      class={classNames()}
      {...buttonProps}
      on:click={local.onClick as EventListener | undefined}
    >
      {props.children}
    </button>
  );
}

interface ExtraButtonGroupProps {
  /** The size of the button group. Defaults to `md`. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

/**
 * Props to pass to a `ButtonGroup` component. Any attribute that is valid for
 * a `div` element may be provided in addition to the props defined in {@link
 * ExtraButtonGroupProps}.
 */
type ButtonGroupProps = JSX.HTMLAttributes<HTMLDivElement> &
  ExtraButtonGroupProps;

/**
 * Construct a button group.
 */
export function ButtonGroup(props: ButtonGroupProps) {
  let classNames = () =>
    cx('btn-group', {
      [`btn-group-${props.size}`]: !!props.size && props.size !== 'md'
    });

  let [_, divProps] = splitProps(props, ['children', 'class', 'size']);

  return (
    <div class={classNames()} {...divProps}>
      {props.children}
    </div>
  );
}
