import { JSX } from 'solid-js';
import { TooltipManager, TooltipPlacement } from 'atom';
type NativeTooltipProps = {
    title?: string | (() => string) | undefined;
    html?: boolean | undefined;
    placement?: TooltipPlacement | (() => TooltipPlacement) | undefined;
    trigger?: "click" | "hover" | "focus" | "manual" | undefined;
    keyBindingCommand?: string | undefined;
    keyBindingTarget?: HTMLElement | undefined;
};
interface TooltipPropsExtra {
    manager: TooltipManager;
    target?: HTMLElement;
    showDelay?: number;
    hideDelay?: number;
    trigger?: 'click' | 'hover' | 'focus' | 'manual';
    children?: JSX.Element;
    class?: string;
}
type TooltipProps = TooltipPropsExtra & NativeTooltipProps;
export default function Tooltip(rawProps: TooltipProps): JSX.Element;
export {};
