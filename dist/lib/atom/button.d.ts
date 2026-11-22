import { JSX } from 'solid-js';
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
export type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> & ExtraButtonProps;
/**
 * Construct a button.
 */
export default function Button(rawProps: ButtonProps): JSX.Element;
interface ExtraButtonGroupProps {
    /** The size of the button group. Defaults to `md`. */
    size?: 'xs' | 'sm' | 'md' | 'lg';
}
/**
 * Props to pass to a `ButtonGroup` component. Any attribute that is valid for
 * a `div` element may be provided in addition to the props defined in {@link
 * ExtraButtonGroupProps}.
 */
type ButtonGroupProps = JSX.HTMLAttributes<HTMLDivElement> & ExtraButtonGroupProps;
/**
 * Construct a button group.
 */
export declare function ButtonGroup(props: ButtonGroupProps): JSX.Element;
export {};
