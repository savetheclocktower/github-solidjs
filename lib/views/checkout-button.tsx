import classnames from 'classnames';
import { Show } from 'solid-js';

import EnableableOperation from '../models/enableable-operation';

import { CHECKOUT_STATES as CheckoutStates } from '../controllers/pr-checkout-controller';

interface CheckoutButtonProps {
  checkoutOperation: EnableableOperation;
  classNamePrefix: string;
  class?: string;
}
export default function CheckoutButton(props: CheckoutButtonProps) {
  // Everything follows the operation, which changes as a checkout proceeds.
  const reason = () =>
    props.checkoutOperation.isEnabled()
      ? null
      : (props.checkoutOperation.why() as (typeof CheckoutStates)['CURRENT']);
  const buttonText = () =>
    reason()?.when({ current: 'Checked out', default: 'Checkout' }) ??
    'Checkout';
  const stateClassName = () => {
    let r = reason();
    if (!r) return '';
    return `${props.classNamePrefix}${r.when({
      disabled: 'disabled',
      busy: 'busy',
      current: 'current',
      default: ''
    })}`;
  };

  return (
    <Show when={reason() !== CheckoutStates.HIDDEN}>
      <button
        type="button"
        class={classnames(
          props.class,
          'btn',
          'btn-primary',
          'checkoutButton',
          stateClassName()
        )}
        disabled={!!reason()}
        title={reason() ? props.checkoutOperation.getMessage() : undefined}
        onClick={() => props.checkoutOperation.run()}
      >
        {buttonText()}
      </button>
    </Show>
  );
}
