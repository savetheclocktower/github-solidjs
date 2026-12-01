import { Tabs } from '@ark-ui/solid/tabs';
import { createSignal } from 'solid-js';

import { TabList } from '../../lib/atom/ui/tabs';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// `PrDetailView`'s sub-tabs use Ark's `Tabs`, with our `TabList`. These
// specs check that Ark's keyboard handling works inside Pulsar, where its key
// handler must run before Pulsar's keymap listener on `document` swallows
// the keystroke.
describe('Ark tabs, as PrDetailView uses them', () => {
  let selected: () => string;
  let onValueChange: jasmine.Spy;
  let dispatched: string[];
  let container: HTMLElement;

  beforeEach(() => {
    dispatched = [];
    atom.commands.onWillDispatch((event) => dispatched.push(event.type));

    let [value, setValue] = createSignal('OVERVIEW');
    selected = value;
    onValueChange = jasmine
      .createSpy('onValueChange')
      .andCallFake((details: { value: string }) => setValue(details.value));

    ({ container } = renderWithPulsar(() => (
      <Tabs.Root class="github-tabs" value={value()} onValueChange={onValueChange}>
        <TabList class="github-tablist">
          <Tabs.Trigger class="github-tab" value="OVERVIEW">Overview</Tabs.Trigger>
          <Tabs.Trigger class="github-tab" value="BUILD_STATUS">Build Status</Tabs.Trigger>
          <Tabs.Trigger class="github-tab" value="COMMITS">Commits</Tabs.Trigger>
          <Tabs.Trigger class="github-tab" value="FILES">Files</Tabs.Trigger>
        </TabList>
        <Tabs.Content class="github-tab-panel" value="OVERVIEW">overview</Tabs.Content>
        <Tabs.Content class="github-tab-panel" value="BUILD_STATUS">build</Tabs.Content>
        <Tabs.Content class="github-tab-panel" value="COMMITS">commits</Tabs.Content>
        <Tabs.Content class="github-tab-panel" value="FILES">files</Tabs.Content>
      </Tabs.Root>
    )));
  });

  let triggers = () =>
    Array.from(container.querySelectorAll<HTMLElement>('.github-tab'));
  // Ark (via zag) moves focus asynchronously, a frame or two later depending
  // on its version, so wait until focus leaves the tab it started on.
  let press = async (key: string) => {
    let from = document.activeElement!;
    from.dispatchEvent(
      new KeyboardEvent('keydown', { key, code: key, bubbles: true, cancelable: true })
    );
    await waitForCondition(() => document.activeElement !== from, `focus to move on ${key}`);
  };
  let focusedTab = () => document.activeElement?.textContent;

  it('moves to the next and previous tabs with the arrow keys', async () => {
    triggers()[0].focus();

    await press('ArrowRight');
    assert.strictEqual(focusedTab(), 'Build Status');
    await press('ArrowRight');
    assert.strictEqual(focusedTab(), 'Commits');
    await press('ArrowLeft');
    assert.strictEqual(focusedTab(), 'Build Status');

    assert.notInclude(dispatched, 'core:move-right');
    assert.notInclude(dispatched, 'core:move-left');
  });

  it('selects the tab it moves to', async () => {
    triggers()[0].focus();
    await press('ArrowRight');
    await waitForCondition(() => selected() === 'BUILD_STATUS', 'the tab to be selected');
  });

  it('moves to the first and last tabs with Home and End', async () => {
    triggers()[1].focus();

    await press('End');
    assert.strictEqual(focusedTab(), 'Files');
    await press('Home');
    assert.strictEqual(focusedTab(), 'Overview');
  });
});
