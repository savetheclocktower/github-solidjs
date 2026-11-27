import TabGroup from '../lib/tab-group';
import { TabbableInput } from '../lib/views/tabbable';
import { assert } from './helpers';
import { renderWithPulsar } from './render';

type Focusable = HTMLElement;

function spyOf(element: Focusable) {
  return element.focus as unknown as jasmine.Spy;
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

describe('TabGroup', () => {
  describe('with tabbable elements', () => {
    let group: TabGroup;
    let zero: Focusable, one: Focusable, two: Focusable;
    let currentFocus: Focusable | undefined;
    let skip: Set<Focusable>;

    beforeEach(() => {
      group = new TabGroup();
      currentFocus = undefined;

      let { container } = renderWithPulsar(() => (
        <div>
          <TabbableInput tabGroup={group} type="text" id="zero" />
          <TabbableInput tabGroup={group} type="text" id="one" />
          <TabbableInput tabGroup={group} type="text" id="two" />
        </div>
      ));

      zero = container.querySelector('#zero')!;
      one = container.querySelector('#one')!;
      two = container.querySelector('#two')!;

      skip = new Set();

      for (let element of [zero, one, two]) {
        spyOn(element, 'focus').andCallFake(() => {
          if (!skip.has(element)) {
            currentFocus = element;
          }
        });
      }

      spyOn(group, 'getCurrentFocus').andCallFake(
        () => currentFocus as Element
      );
    });

    it('appends elements into a doubly-linked circular list', () => {
      let current: Focusable = zero;

      current = group.after(current) as Focusable;
      assert.strictEqual(current.id, 'one');
      current = group.after(current) as Focusable;
      assert.strictEqual(current.id, 'two');
      current = group.after(current) as Focusable;
      assert.strictEqual(current.id, 'zero');

      current = group.before(current) as Focusable;
      assert.strictEqual(current.id, 'two');
      current = group.before(current) as Focusable;
      assert.strictEqual(current.id, 'one');
      current = group.before(current) as Focusable;
      assert.strictEqual(current.id, 'zero');
      current = group.before(current) as Focusable;
      assert.strictEqual(current.id, 'two');
    });

    it('brings focus to a successor element, wrapping around at the end', () => {
      group.focusAfter(zero);
      assert.strictEqual(spyOf(one).callCount, 1);

      group.focusAfter(one);
      assert.strictEqual(spyOf(two).callCount, 1);

      group.focusAfter(two);
      assert.strictEqual(spyOf(zero).callCount, 1);
    });

    it('skips elements that do not receive focus when moving forward', () => {
      skip.add(one);

      group.focusAfter(zero);
      assert.strictEqual(spyOf(two).callCount, 1);
    });

    it('is a no-op with unregistered elements', () => {
      let unregistered = document.createElement('div');

      group.focusAfter(unregistered);
      group.focusBefore(unregistered);

      assert.isFalse(spyOf(zero).wasCalled);
      assert.isFalse(spyOf(one).wasCalled);
      assert.isFalse(spyOf(two).wasCalled);
    });

    it('brings focus to a predecessor element, wrapping around at the beginning', () => {
      group.focusBefore(zero);
      assert.strictEqual(spyOf(two).callCount, 1);

      group.focusBefore(two);
      assert.strictEqual(spyOf(one).callCount, 1);

      group.focusBefore(one);
      assert.strictEqual(spyOf(zero).callCount, 1);
    });

    it('skips elements that do not receive focus when moving backwards', () => {
      skip.add(one);

      group.focusBefore(two);
      assert.strictEqual(spyOf(zero).callCount, 1);
    });

    describe('removing elements', () => {
      it('is a no-op for elements that are not present', () => {
        let unregistered = document.createElement('div');
        group.removeElement(unregistered);
      });

      it('removes the first element', () => {
        group.removeElement(zero);

        // No-op
        group.focusAfter(zero);
        assert.isFalse(spyOf(zero).wasCalled);
        assert.isFalse(spyOf(one).wasCalled);
        assert.isFalse(spyOf(two).wasCalled);

        group.focusAfter(one);
        assert.strictEqual(spyOf(two).callCount, 1);

        group.focusAfter(two);
        assert.strictEqual(spyOf(one).callCount, 1);

        group.focusBefore(two);
        assert.strictEqual(spyOf(one).callCount, 2);

        group.focusBefore(one);
        assert.strictEqual(spyOf(two).callCount, 2);
      });

      it('removes an interior element', () => {
        group.removeElement(one);

        group.focusAfter(zero);
        assert.strictEqual(spyOf(two).callCount, 1);

        group.focusAfter(two);
        assert.strictEqual(spyOf(zero).callCount, 1);

        group.focusBefore(two);
        assert.strictEqual(spyOf(zero).callCount, 2);

        group.focusBefore(zero);
        assert.strictEqual(spyOf(two).callCount, 2);
      });

      it('removes the final element', () => {
        group.removeElement(two);

        group.focusAfter(zero);
        assert.strictEqual(spyOf(one).callCount, 1);

        group.focusAfter(one);
        assert.strictEqual(spyOf(zero).callCount, 1);

        group.focusBefore(zero);
        assert.strictEqual(spyOf(one).callCount, 2);

        group.focusBefore(one);
        assert.strictEqual(spyOf(zero).callCount, 2);
      });
    });
  });

  // Port change: `autofocus()` waits a frame (children register after the
  // parent's `onMount`), so these specs wait for it.
  describe('autofocus', () => {
    it('brings focus to the first rendered element with autofocus', async () => {
      let group = new TabGroup();

      let { container } = renderWithPulsar(() => (
        <div>
          <TabbableInput tabGroup={group} type="text" id="zero" />
          {false && (
            <TabbableInput
              tabGroup={group}
              autofocus
              type="text"
              id="missing"
            />
          )}
          <TabbableInput tabGroup={group} type="text" id="one" />
          <TabbableInput tabGroup={group} autofocus type="text" id="two" />
          <TabbableInput tabGroup={group} autofocus type="text" id="three" />
        </div>
      ));

      let elements = ['zero', 'one', 'two', 'three'].map(
        (id) => container.querySelector<HTMLElement>(`#${id}`)!
      );
      for (let element of elements) {
        spyOn(element, 'focus');
      }

      group.autofocus();
      await nextFrame();

      assert.isFalse(spyOf(elements[0]).wasCalled);
      assert.isFalse(spyOf(elements[1]).wasCalled);
      assert.isTrue(spyOf(elements[2]).wasCalled);
      assert.isFalse(spyOf(elements[3]).wasCalled);
    });

    it('is a no-op if no elements are autofocusable', async () => {
      let group = new TabGroup();

      let { container } = renderWithPulsar(() => (
        <div>
          <TabbableInput tabGroup={group} type="text" id="zero" />
          <TabbableInput tabGroup={group} type="text" id="one" />
        </div>
      ));

      let elements = ['zero', 'one'].map(
        (id) => container.querySelector<HTMLElement>(`#${id}`)!
      );
      for (let element of elements) {
        spyOn(element, 'focus');
      }

      group.autofocus();
      await nextFrame();

      assert.isFalse(spyOf(elements[0]).wasCalled);
      assert.isFalse(spyOf(elements[1]).wasCalled);
    });
  });
});
