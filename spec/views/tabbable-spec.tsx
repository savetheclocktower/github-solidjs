import { createSignal, Show } from 'solid-js';

import TabGroup from '../../lib/tab-group';
import { TabbableButton, TabbableInput, TabbableSelect, TabbableWrapper } from '../../lib/views/tabbable';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: `makeTabbable(Component)` is now `<TabbableWrapper
// component={…}>` plus the `Tabbable*` shorthands. Dropped: "customizes the
// ref used to register commands" (`rootRefProp` is gone; the wrapper uses the
// component's `ref`), "passes commands to the wrapped component" (the port
// has no `passCommands`), and TabbableSelect's keydown proxying
// (`solid-select` handles its own keys; see `atom/ui/select`).

describe('Tabbable', () => {
  let tabGroup: TabGroup;

  beforeEach(() => {
    tabGroup = new TabGroup();
  });

  describe('with an HTML tag', () => {
    it('renders the tag with tabIndex -1 and passes other props through', () => {
      let { container } = renderWithPulsar(() => (
        <TabbableInput tabGroup={tabGroup} class="other" value="value" />
      ));
      let input = container.querySelector('input')!;
      assert.strictEqual(input.tabIndex, -1);
      assert.isTrue(input.classList.contains('other'));
      assert.strictEqual(input.value, 'value');
    });

    it("doesn't pass its own props to the element", () => {
      let { container } = renderWithPulsar(() => (
        <TabbableInput tabGroup={tabGroup} autofocus={false} />
      ));
      let input = container.querySelector('input')!;
      for (let name of ['tabgroup', 'autofocus']) {
        assert.isFalse(input.hasAttribute(name), `has a ${name} attribute`);
      }
      assert.isUndefined((input as any).tabGroup);
    });

    it('moves focus within the tab group on core:focus-next and core:focus-previous', () => {
      let { container } = renderWithPulsar(() => (
        <TabbableButton tabGroup={tabGroup} class="b" />
      ));
      let button = container.querySelector<HTMLElement>('button.b')!;
      let focusAfter = spyOn(tabGroup, 'focusAfter');
      let focusBefore = spyOn(tabGroup, 'focusBefore');

      atom.commands.dispatch(button, 'core:focus-next');
      assert.deepEqual(focusAfter.mostRecentCall.args, [button]);

      atom.commands.dispatch(button, 'core:focus-previous');
      assert.deepEqual(focusBefore.mostRecentCall.args, [button]);
    });
  });

  describe('with a component', () => {
    function Example(props: { ref?: (el: HTMLElement) => void; other?: string }) {
      return <div class="example" data-other={props.other} ref={props.ref} />;
    }

    it('renders the component and passes other props through', () => {
      let { container } = renderWithPulsar(() => (
        <TabbableWrapper component={Example as never} tabGroup={tabGroup} {...({ other: 'value' } as {})} />
      ));
      let div = container.querySelector<HTMLElement>('.example')!;
      assert.strictEqual(div.dataset.other, 'value');
      assert.strictEqual(div.tabIndex, -1);
    });
  });

  describe('membership in the tab group', () => {
    it('adds the element, then removes it on unmount', () => {
      let [shown, setShown] = createSignal(true);
      let { container } = renderWithPulsar(() => (
        <Show when={shown()}>
          <TabbableButton tabGroup={tabGroup} />
        </Show>
      ));
      let button = container.querySelector('button')!;
      assert.isTrue(tabGroup.hasElement(button));

      setShown(false);
      assert.isFalse(tabGroup.hasElement(button));
    });

    it('keeps the order of the remaining elements after one unmounts', () => {
      let [middle, setMiddle] = createSignal(true);
      let { container } = renderWithPulsar(() => (
        <>
          <TabbableButton tabGroup={tabGroup} class="first" />
          <Show when={middle()}>
            <TabbableButton tabGroup={tabGroup} class="middle" />
          </Show>
          <TabbableButton tabGroup={tabGroup} class="last" />
        </>
      ));
      let first = container.querySelector<HTMLElement>('.first')!;
      let last = container.querySelector<HTMLElement>('.last')!;

      setMiddle(false);
      assert.strictEqual(tabGroup.after(first), last);
      assert.strictEqual(tabGroup.before(last), first);
    });

    it('makes the element the autofocus target when asked', () => {
      let { container } = renderWithPulsar(() => (
        <>
          <TabbableButton tabGroup={tabGroup} class="a" />
          <TabbableButton tabGroup={tabGroup} class="b" autofocus />
        </>
      ));
      assert.strictEqual(tabGroup.autofocusTarget, container.querySelector('.b'));
    });
  });

  describe('TabbableSelect', () => {
    it('joins the tab group', () => {
      let { container } = renderWithPulsar(() => (
        <TabbableSelect tabGroup={tabGroup} options={['a', 'b']} />
      ));
      let input = container.querySelector('input');
      assert.isNotNull(input);
      assert.isTrue(
        [...tabGroup.nodesByElement.keys()].some((el) => el === input || el.contains(input)),
        'some element of the select is in the tab group'
      );
    });
  });
});
