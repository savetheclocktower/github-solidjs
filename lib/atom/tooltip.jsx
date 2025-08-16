import { createEffect, mergeProps, onCleanup, onMount, Show } from 'solid-js';
import { Portal } from 'solid-js/web';
import { Disposable } from 'atom';

import { createItem, EMPTY_FUNCTION } from '../helpers';

const VERBATIM_OPTION_PROPS = [
  'title', 'html', 'placement', 'trigger', 'keyBindingCommand', 'keyBindingTarget',
];

// const OPTION_PROPS = [
//   ...VERBATIM_OPTION_PROPS,
//   'tooltips', 'className', 'showDelay', 'hideDelay',
// ];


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
/**
 * @param {Object} rawProps
 * @param {import('atom').TooltipManager} rawProps.manager
 * @param {HTMLElement=} rawProps.target
 * @param {string=} rawProps.class
 * @param {number=} rawProps.showDelay
 * @param {number=} rawProps.hideDelay
 * @param {string=} rawProps.title
 * @param {('hover' | 'click' | 'focus' | 'manual')=} rawProps.trigger
 * @param {function(): import('solid-js').JSX.Element=} rawProps.children
 * @param {import('../helpers').RefHolder=} rawProps.itemHolder TEMP
 */
export default function Tooltip(rawProps) {
  let props = mergeProps({
    getItemComponent: EMPTY_FUNCTION
  }, rawProps);
  console.log('[Tooltip] props:', props);

  let refSub = new Disposable();
  let tipSub = new Disposable();

  createEffect(() => {
    tipSub.dispose();
    if (props.target === null) return;
    tipSub = setupTooltip();
  })

  const setupTooltip = () => {
    if (!props.target) return new Disposable();
    let options = {};
    VERBATIM_OPTION_PROPS.forEach(key => {
      if (props[key] !== undefined) {
        options[key] = props[key];
      }
    });
    if (props.class !== undefined) {
      options.class = props.class;
    }
    if (props.showDelay !== undefined || props.hideDelay !== undefined) {
      const delayDefaults = (props.trigger === 'hover' || props.trigger === undefined)
        ? { show: 1000, hide: 100 }
        : { show: 0, hide: 0 };

      options.delay = {
        show: props.showDelay ?? delayDefaults.show,
        hide: props.hideDelay ?? delayDefaults.hide
      };
    }
    if (props.children) {
      options.item = createItem(node, props.itemHolder);
    }
    return props.manager.add(props.target, options);
  };

  onMount(() => setupTooltip());
  onCleanup(() => {
    refSub.dispose();
    tipSub.dispose();
  });

  let node = document.createElement('div');
  node.className = 'react-atom-tooltip';

  return (
    <Show when={!!props.children}>
      <Portal mount={node}>
        {props.children()}
      </Portal>
    </Show>
  );
}
