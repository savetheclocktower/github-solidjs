import { TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';
import * as _ from 'underscore-plus';

import Hunk from '../../lib/models/patch/hunk';
import HunkHeaderView from '../../lib/views/hunk-header-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof HunkHeaderView>;

// Port changes: `itemType` is a name rather than the item class, and the
// keystroke and tooltip are read from the DOM and the tooltip manager rather
// than from child component props.

describe('HunkHeaderView', () => {
  let hunk: Hunk;

  beforeEach(() => {
    hunk = new Hunk({
      oldStartRow: 0,
      oldRowCount: 10,
      newStartRow: 1,
      newRowCount: 11,
      sectionHeading: 'section heading',
      marker: null as never,
      regions: []
    } as never);
  });

  function build(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      refTarget: undefined,
      hunk,
      isSelected: false,
      selectionMode: 'hunk',
      stagingStatus: 'unstaged',
      toggleSelectionLabel: 'default',
      discardSelectionLabel: 'default',
      toggleSelection: () => {},
      discardSelection: () => {},
      mouseDown: () => {},
      itemType: 'ChangedFileItem',
      ...overrides
    });
    let result = renderWithPulsar(() => <HunkHeaderView {...props} />);
    let find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      result.container.querySelector<T>(selector);
    return { ...result, setProps, find, root: () => find('.github-HunkHeaderView')! };
  }

  it('applies a CSS class when selected', () => {
    let { root, setProps } = build({ isSelected: true });
    assert.isTrue(root().classList.contains('github-HunkHeaderView--isSelected'));

    setProps({ isSelected: false });
    assert.isFalse(root().classList.contains('github-HunkHeaderView--isSelected'));
  });

  it('applies a CSS class in hunk selection mode', () => {
    let { root, setProps } = build({ selectionMode: 'hunk' });
    assert.isTrue(root().classList.contains('github-HunkHeaderView--isHunkMode'));

    setProps({ selectionMode: 'line' });
    assert.isFalse(root().classList.contains('github-HunkHeaderView--isHunkMode'));
  });

  it('renders the hunk header title', () => {
    let { find } = build();
    assert.strictEqual(find('.github-HunkHeaderView-title')!.textContent, '@@ -0,10 +1,11 @@ section heading');
  });

  it('renders a button to toggle the selection', () => {
    let toggleSelection = jasmine.createSpy('toggleSelection');
    let { find } = build({ toggleSelectionLabel: 'Do the thing', toggleSelection });
    let button = find('button.github-HunkHeaderView-stageButton')!;
    // (The button also shows the toggle's keystroke; see below.)
    let keystroke = button.querySelector('.keystroke')?.textContent ?? '';
    assert.strictEqual(button.textContent!.replace(keystroke, ''), 'Do the thing');
    fireEvent.click(button);
    assert.isTrue(toggleSelection.wasCalled);
  });

  it('includes the keystroke for the toggle action', () => {
    let element = document.createElement('div');
    element.className = 'github-HunkHeaderViewTest';
    let sub = atom.keymaps.add(__filename, {
      '.github-HunkHeaderViewTest': { 'ctrl-enter': 'core:confirm' }
    });

    let { find } = build({ toggleSelectionLabel: 'text', refTarget: element as unknown as TextEditorElement });

    // The binding for the target wins over the general `core:confirm` ones.
    assert.strictEqual(
      find('.github-HunkHeaderView-stageButton .keystroke')!.textContent,
      _.humanizeKeystroke('ctrl-enter')
    );
    sub.dispose();
  });

  it('renders a button to discard an unstaged selection', () => {
    let discardSelection = jasmine.createSpy('discardSelection');
    let { find } = build({ stagingStatus: 'unstaged', discardSelectionLabel: 'Nope', discardSelection });
    let button = find('button.github-HunkHeaderView-discardButton')!;
    assert.isNotNull(button);
    let tooltips = atom.tooltips.findTooltips(button) as unknown as Array<{ getTitle(): string }>;
    assert.lengthOf(tooltips, 1);
    assert.strictEqual(tooltips[0].getTitle(), 'Nope');
    fireEvent.click(button);
    assert.isTrue(discardSelection.wasCalled);
  });

  it('triggers the mousedown handler', () => {
    let mouseDown = jasmine.createSpy('mouseDown');
    let { root } = build({ mouseDown });

    fireEvent.mouseDown(root());

    assert.isTrue(mouseDown.wasCalled);
    assert.strictEqual(mouseDown.mostRecentCall.args[1], hunk);
  });

  it('stops mousedown events on the toggle button from propagating', () => {
    let mouseDown = jasmine.createSpy('mouseDown');
    let { find } = build({ mouseDown });

    let event = new MouseEvent('mousedown', { bubbles: true });
    let stopPropagation = spyOn(event, 'stopPropagation').andCallThrough();
    find('.github-HunkHeaderView-stageButton')!.dispatchEvent(event);

    assert.isFalse(mouseDown.wasCalled);
    assert.isTrue(stopPropagation.wasCalled);
  });

  it('does not render extra buttons when in a CommitDetailItem', () => {
    let { find } = build({ itemType: 'CommitDetailItem' });
    assert.isNull(find('.github-HunkHeaderView-stageButton'));
    assert.isNull(find('.github-HunkHeaderView-discardButton'));
  });
});
