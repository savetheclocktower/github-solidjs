import { fireEvent } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import { CHECKOUT_STATES } from '../../lib/controllers/pr-checkout-controller';
import EnableableOperation from '../../lib/models/enableable-operation';
import CheckoutButton from '../../lib/views/checkout-button';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: extra class names come as one `class` string.

describe('CheckoutButton', () => {
  let current = () => new EnableableOperation(() => {}).disable(CHECKOUT_STATES.CURRENT);

  function build(checkoutOperation: EnableableOperation, props: { class?: string; classNamePrefix?: string } = {}) {
    let { container } = renderWithPulsar(() => (
      <CheckoutButton checkoutOperation={checkoutOperation} classNamePrefix={props.classNamePrefix ?? ''} class={props.class} />
    ));
    return () => container.querySelector<HTMLButtonElement>('.checkoutButton');
  }

  it('renders checkout button with proper class names', () => {
    let button = build(current(), { class: 'not necessary', classNamePrefix: 'prefix--' })()!;
    assert.isTrue(button.classList.contains('prefix--current'));
    assert.isTrue(button.classList.contains('not'));
    assert.isTrue(button.classList.contains('necessary'));
  });

  it('triggers its operation callback on click', () => {
    let callback = jasmine.createSpy('callback');
    let button = build(new EnableableOperation(callback))()!;
    assert.strictEqual(button.textContent, 'Checkout');
    fireEvent.click(button);
    assert.isTrue(callback.wasCalled);
  });

  it('renders as disabled with hover text set to the disablement message', () => {
    let button = build(new EnableableOperation(() => {}).disable(CHECKOUT_STATES.DISABLED, 'message'))()!;
    assert.isTrue(button.disabled);
    assert.strictEqual(button.textContent, 'Checkout');
    assert.strictEqual(button.title, 'message');
  });

  it('changes the button text when disabled because the PR is the current branch', () => {
    let button = build(new EnableableOperation(() => {}).disable(CHECKOUT_STATES.CURRENT, 'message'))()!;
    assert.isTrue(button.disabled);
    assert.strictEqual(button.textContent, 'Checked out');
    assert.strictEqual(button.title, 'message');
  });

  it('renders hidden', () => {
    assert.isNull(build(new EnableableOperation(() => {}).disable(CHECKOUT_STATES.HIDDEN, 'message'))());
  });

  it('follows its operation as it changes', () => {
    let enabled = new EnableableOperation(() => {});
    let [operation, setOperation] = createSignal(enabled);
    let { container } = renderWithPulsar(() => <CheckoutButton checkoutOperation={operation()} classNamePrefix="p--" />);
    let button = () => container.querySelector<HTMLButtonElement>('.checkoutButton');
    assert.strictEqual(button()!.textContent, 'Checkout');

    setOperation(enabled.disable(CHECKOUT_STATES.BUSY, 'Checking out…'));
    assert.isTrue(button()!.disabled);
    assert.isTrue(button()!.classList.contains('p--busy'));

    setOperation(enabled.disable(CHECKOUT_STATES.CURRENT, 'Current'));
    assert.strictEqual(button()!.textContent, 'Checked out');

    setOperation(enabled.disable(CHECKOUT_STATES.HIDDEN, 'No repository'));
    assert.isNull(button());
  });
});
