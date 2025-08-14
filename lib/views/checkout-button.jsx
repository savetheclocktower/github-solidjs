import classnames from 'classnames';
import { CHECKOUT_STATES as CheckoutStates } from '../controllers/pr-checkout-controller';

// checkoutOp: EnableOperationPropType
// classNamePrefix: string
// classNames?: string[]

export default function CheckoutButton(props) {
  let buttonText = 'Checkout';
  let buttonTitle = null;

  let extraClassNames = ''

  if (!props.checkoutOp.isEnabled()) {
    buttonTitle = props.checkoutOp.getMessage();
    const reason = props.checkoutOp.why();
    if (reason === CheckoutStates.HIDDEN) {
      return null;
    }

    buttonText = reason.when({ current: 'Checked out', default: 'Checkout' });

    extraClassNames = classnames(`${props.classNamePrefix}${reason.when({
      disabled: 'disabled',
      busy: 'busy',
      current: 'current'
    })}`);
  }

  let classNames = classnames(extraClassNames, 'btn', 'btn-primary', 'checkoutButton');

  return (
    <button
      type="button"
      class={classNames}
      disabled={!props.checkoutOp.isEnabled()}
      title={buttonTitle}
      onClick={() => props.checkoutOp.run()}
    >
      {buttonText}
    </button>
  );
}
