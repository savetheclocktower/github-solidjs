import { Disposable, TooltipPlacement } from 'atom';
import {
  createEffect,
  JSX,
  mergeProps,
  onCleanup,
  Ref,
  Show,
  splitProps
} from 'solid-js';
import { Portal } from 'solid-js/web';

import { useAtom } from '../atom-environment';

import { assignRef, EMPTY_FUNCTION } from '../helpers';

type AllTooltipOptions = {
  item?: object | undefined;
  title?: string | (() => string) | undefined;
  html?: boolean | undefined;
  keyBindingCommand?: string | undefined;
  keyBindingTarget?: HTMLElement | undefined;
  class?: string | undefined;
  placement?: TooltipPlacement | (() => TooltipPlacement) | undefined;
  trigger?: 'click' | 'hover' | 'focus' | 'manual' | undefined;
  delay?: { show: number; hide: number } | undefined;
};

type NativeTooltipProps = {
  title?: string | (() => string) | undefined;
  html?: boolean | undefined;
  placement?: TooltipPlacement | (() => TooltipPlacement) | undefined;
  trigger?: 'click' | 'hover' | 'focus' | 'manual' | undefined;
  keyBindingCommand?: string | undefined;
  keyBindingTarget?: HTMLElement | undefined;
};

const VERBATIM_OPTION_PROPS: Array<keyof NativeTooltipProps> = [
  'title',
  'html',
  'placement',
  'trigger',
  'keyBindingCommand',
  'keyBindingTarget'
];

interface TooltipPropsExtra {
  target?: HTMLElement;
  showDelay?: number;
  hideDelay?: number;
  trigger?: 'click' | 'hover' | 'focus' | 'manual';
  children?: JSX.Element;
  class?: string;
  ref?: Ref<Disposable>;
}

type TooltipProps = TooltipPropsExtra & NativeTooltipProps;

export default function Tooltip(rawProps: TooltipProps) {
  const { tooltips: manager } = useAtom();
  // Whether this tooltip has custom content. Checked once without reading
  // `children`; in Solid, reading `props.children` builds the content, but the
  // content is already built once in the `Portal` below.
  const hasChildren = 'children' in rawProps;
  let props = mergeProps(
    {
      getItemComponent: EMPTY_FUNCTION
    },
    rawProps
  );

  let node = document.createElement('div');
  node.classList.add('react-atom-tooltip');

  const [verbatimOptionProps] = splitProps(props, VERBATIM_OPTION_PROPS);

  createEffect(() => {
    if (!props.target) return;
    let options: Partial<AllTooltipOptions> = { ...verbatimOptionProps };
    if (props.class !== undefined) {
      options.class = props.class;
    }
    if (props.showDelay !== undefined || props.hideDelay !== undefined) {
      const delayDefaults =
        props.trigger === 'hover' || props.trigger === undefined
          ? { show: 1000, hide: 100 }
          : { show: 0, hide: 0 };

      options.delay = {
        show: props.showDelay ?? delayDefaults.show,
        hide: props.hideDelay ?? delayDefaults.hide
      };
    }
    if (hasChildren) {
      options.item = node;
    }
    let sub = manager.add(props.target, options);
    if (props.ref) assignRef(props.ref, sub);
    onCleanup(() => sub.dispose());
  });

  return (
    <Show when={hasChildren}>
      <Portal mount={node}>{props.children}</Portal>
    </Show>
  );
}
