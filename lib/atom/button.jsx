import cx from 'classnames';
import { mergeProps, splitProps } from 'solid-js';

/**
 * @typedef ExtraButtonProps
 * @property {string=} class Any class names to add in addition to the defaults.
 * @property {string=} icon The name of the icon to apply to the button.
 * @property {import('solid-js').JSX.Element=} children Content to render
 *   within the button.
 * @property {'xs' | 'sm' | 'md' | 'lg'=} size The size of the button. Defaults
 *   to `md`.
 */

/**
 * @typedef {ExtraButtonProps & import('solid-js').JSX.ButtonHTMLAttributes<HTMLButtonElement>} ButtonProps
 */

/** @type {Array<keyof ExtraButtonProps>} */
const EXTRA_BUTTON_PROPS = [
  'class',
  'icon',
  'children',
  'size'
];

/**
 * Construct a button.
 *
 * @param {ButtonProps} rawProps Props to pass to the button; see
 * {@link ButtonProps}. Any attribute that is valid to use on a `button`
 * element can also be provided.
 */
export default function Button(rawProps) {
  let props = mergeProps({
    icon: null,
    size: 'md'
  }, rawProps);

  let [_, buttonProps] = splitProps(props, EXTRA_BUTTON_PROPS)

  let classNames = () => cx('btn', props.class, {
    'icon': !!props.icon,
    [`icon-${props.icon}`]: !!props.icon,
    [`btn-${props.size}`]: !!props.size && props.size !== 'md'
  });

  return (
    <button
      type="button"
      class={classNames()}
      {...buttonProps}
    >
      {props.children}
    </button>
  )
}

/**
 * @typedef ExtraButtonGroupProps
 * @property {'xs' | 'sm' | 'md' | 'lg'=} size The size of the button group.
 *   Defaults to `md`.
 */

/**
 * @typedef {ExtraButtonGroupProps & import('solid-js').JSX.HTMLAttributes<HTMLDivElement>} ButtonGroupProps
 */

/**
 * Construct a button group.
 *
 * @param {ButtonGroupProps} props Props to pass to the button group. Any
 * attribute that is valid to use on a `div` element can also be provided.
 */
export function ButtonGroup(props) {
  let classNames = () => cx('btn-group', {
    [`btn-group-${props.size}`]: !!props.size && props.size !== 'md'
  });

  let [_, divProps] = splitProps(props, ['children', 'class', 'size']);

  return (
    <div class={classNames()} {...divProps}>
      {props.children}
    </div>
  );
}
