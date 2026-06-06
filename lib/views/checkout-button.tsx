import classnames from 'classnames';

import EnableableOperation from '../models/enableable-operation';

import { CHECKOUT_STATES as CheckoutStates } from '../controllers/pr-checkout-controller';

// checkoutOp: EnableOperationPropType
// classNamePrefix: string
// classNames?: string[]
interface CheckoutButtonProps {
  checkoutOperation: EnableableOperation;
  classNamePrefix: string;
  class?: string;
}
export default function CheckoutButton(props: CheckoutButtonProps) {
  let buttonText = 'Checkout';
  let buttonTitle = null;

  let extraClassNames = props.class ?? '';
  let disabledStateClassName = '';

  if (!props.checkoutOperation.isEnabled()) {
    buttonTitle = props.checkoutOperation.getMessage();
    const reason = props.checkoutOperation.why();
    if (reason === CheckoutStates.HIDDEN) {
      return null;
    }

    // @ts-ignore TODO
    buttonText = reason.when({ current: 'Checked out', default: 'Checkout' });

    // @ts-ignore TODO
    disabledStateClassName = `${props.classNamePrefix}${reason.when({
      disabled: 'disabled',
      busy: 'busy',
      current: 'current'
    })}`;
  }

  let classNames = classnames(
    extraClassNames,
    'btn',
    'btn-primary',
    'checkoutButton',
    disabledStateClassName
  );

  return (
    <button
      type="button"
      class={classNames}
      disabled={!props.checkoutOperation.isEnabled()}
      title={buttonTitle ?? undefined}
      onClick={() => props.checkoutOperation.run()}
    >
      {buttonText}
    </button>
  );
}
