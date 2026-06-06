import { Disposable, TooltipManager, TooltipPlacement } from 'atom';
import {
  JSX,
  Ref,
  Show,
  createEffect,
  mergeProps,
  onCleanup,
  splitProps
} from 'solid-js';
import { Portal } from 'solid-js/web';

import { EMPTY_FUNCTION, assignRef } from '../helpers';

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

// manager: PropTypes.object.isRequired,
// target: RefHolderPropType.isRequired,
// title: PropTypes.oneOfType([
//   PropTypes.string,
//   PropTypes.func,
// ]),
// html: PropTypes.bool,
// className: PropTypes.string,
// placement: PropTypes.oneOfType([
//   PropTypes.string,
//   PropTypes.func,
// ]),
// trigger: PropTypes.oneOf(['hover', 'click', 'focus', 'manual']),
// showDelay: PropTypes.number,
// hideDelay: PropTypes.number,
// keyBindingCommand: PropTypes.string,
// keyBindingTarget: PropTypes.element,
// children: PropTypes.element,
// itemHolder: RefHolderPropType,
// tooltipHolder: RefHolderPropType,

interface TooltipPropsExtra {
  manager: TooltipManager;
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
  let props = mergeProps(
    {
      getItemComponent: EMPTY_FUNCTION
    },
    rawProps
  );

  console.log('[Tooltip] props:', props);

  let tipSub = new Disposable();

  let node = document.createElement('div');
  node.classList.add('react-atom-tooltip');

  const setupTooltip = () => {
    if (!props.target) return new Disposable();
    const [verbatimOptionProps] = splitProps(props, VERBATIM_OPTION_PROPS);
    let options: Partial<AllTooltipOptions> = verbatimOptionProps;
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
    if (props.children) {
      options.item = node;
    }
    return props.manager.add(props.target, options);
  };

  createEffect(() => {
    tipSub.dispose();
    if (props.target === null) return;
    tipSub = setupTooltip();
    if (props.ref) {
      assignRef(props.ref, tipSub);
    }
  });

  onCleanup(() => tipSub.dispose());

  return (
    <Show when={!!props.children}>
      <Portal mount={node}>{props.children}</Portal>
    </Show>
  );
}
