import { fireEvent } from '@solidjs/testing-library';

import EmojiReactionsView from '../../lib/views/emoji-reactions-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the reaction picker is attached to the "add emoji" button as
// a tooltip, so these look for that tooltip instead of a
// `ReactionPickerController` element.

type Group = { content: string; viewerHasReacted: boolean; reactors: { totalCount: number } };

const group = (content: string, totalCount: number, viewerHasReacted = false): Group => ({
  content,
  viewerHasReacted,
  reactors: { totalCount }
});

describe('EmojiReactionsView', () => {
  function build(
    reactionGroups: Group[] | null,
    { viewerCanReact = true, addReaction = () => {}, removeReaction = () => {} } = {}
  ) {
    let reactable = { id: 'issue0', reactionGroups, viewerCanReact };
    let result = renderWithPulsar(() => (
      <EmojiReactionsView
        reactable={reactable as never}
        addReaction={addReaction as never}
        removeReaction={removeReaction as never}
      />
    ));
    let find = (selector: string) => result.container.querySelector<HTMLButtonElement>(selector);
    let groups = () => Array.from(result.container.querySelectorAll<HTMLElement>('.github-EmojiReactions-group'));
    let addButton = () => find('.github-EmojiReactions-add');
    return { ...result, find, groups, addButton };
  }

  it('renders reaction groups', () => {
    let { groups } = build([
      group('THUMBS_UP', 10),
      group('THUMBS_DOWN', 5),
      group('ROCKET', 42),
      group('EYES', 13),
      group('LAUGH', 0)
    ]);
    let matching = (emoji: RegExp, count: number) =>
      groups().filter((g) => emoji.test(g.textContent!) && new RegExp(`\\b${count}\\b`).test(g.textContent!));
    assert.lengthOf(matching(/👍/u, 10), 1);
    assert.lengthOf(matching(/👎/u, 5), 1);
    assert.lengthOf(matching(/🚀/u, 42), 1);
    assert.lengthOf(matching(/👀/u, 13), 1);
    assert.isFalse(groups().some((g) => /😆/u.test(g.textContent!)));
  });

  it('gracefully skips unknown emoji', () => {
    let { container } = build([group('AVOCADO', 11)]);
    assert.notMatch(container.textContent!, /\b11\b/);
  });

  it("shows which reactions you've personally given", () => {
    let { find } = build([group('ROCKET', 5, true), group('EYES', 7, false)]);
    assert.isTrue(find('.github-EmojiReactions-group.rocket')!.classList.contains('selected'));
    assert.isFalse(find('.github-EmojiReactions-group.eyes')!.classList.contains('selected'));
  });

  it('adds a reaction to an existing emoji on click', () => {
    let addReaction = jasmine.createSpy('addReaction');
    let removeReaction = jasmine.createSpy('removeReaction');
    let { find } = build([group('THUMBS_UP', 2, false)], { addReaction, removeReaction });
    fireEvent.click(find('.github-EmojiReactions-group.thumbs_up')!);
    assert.deepEqual(addReaction.mostRecentCall.args, ['THUMBS_UP']);
    assert.isFalse(removeReaction.wasCalled);
  });

  it('removes a reaction from an existing emoji on click', () => {
    let addReaction = jasmine.createSpy('addReaction');
    let removeReaction = jasmine.createSpy('removeReaction');
    let { find } = build([group('THUMBS_DOWN', 3, true)], { addReaction, removeReaction });
    fireEvent.click(find('.github-EmojiReactions-group.thumbs_down')!);
    assert.deepEqual(removeReaction.mostRecentCall.args, ['THUMBS_DOWN']);
    assert.isFalse(addReaction.wasCalled);
  });

  it('disables the reaction toggle buttons if the viewer cannot react', () => {
    let { find } = build([group('THUMBS_UP', 2)], { viewerCanReact: false });
    assert.isTrue(find('.github-EmojiReactions-group.thumbs_up')!.disabled);
  });

  it('displays an "add emoji" control if at least one reaction group is empty', () => {
    let { addButton } = build([group('THUMBS_UP', 2), group('THUMBS_DOWN', 0)]);
    assert.isNotNull(addButton());
    assert.isFalse(addButton()!.disabled);
    assert.lengthOf(atom.tooltips.findTooltips(addButton()!), 1);
  });

  it('displays an "add emoji" control when no reaction groups are present', () => {
    // This happens when the Reactable is optimistically rendered.
    let { addButton } = build(null);
    assert.isNotNull(addButton());
    assert.lengthOf(atom.tooltips.findTooltips(addButton()!), 1);
  });

  it('does not display the "add emoji" control if all reaction groups are nonempty', () => {
    let { addButton, container } = build([
      group('THUMBS_UP', 1),
      group('THUMBS_DOWN', 1),
      group('ROCKET', 1),
      group('EYES', 1)
    ]);
    assert.isNull(addButton());
    assert.isNull(container.querySelector('.github-ReactionPicker'));
  });

  it('disables the "add emoji" control if the viewer cannot react', () => {
    let { addButton } = build([group('THUMBS_UP', 1), group('THUMBS_DOWN', 0)], { viewerCanReact: false });
    assert.isTrue(addButton()!.disabled);
  });

  it('shows the reaction picker, with your reactions selected, when "add emoji" is clicked', () => {
    let { addButton } = build([group('THUMBS_UP', 1, true), group('THUMBS_DOWN', 0)]);
    document.body.appendChild(addButton()!.closest('.github-EmojiReactions')!.parentElement!);
    try {
      fireEvent.click(addButton()!);
      let picker = document.querySelector('.tooltip .github-ReactionPicker');
      assert.isNotNull(picker, 'the picker shows in a tooltip');
      let selected = Array.from(picker!.querySelectorAll('.github-ReactionPicker-reaction.selected'));
      assert.deepEqual(
        selected.map((b) => b.textContent),
        ['👍']
      );
    } finally {
      atom.tooltips.findTooltips(addButton()!).forEach((t) => (t as any).hide());
      addButton()!.closest('.github-EmojiReactions')!.parentElement!.remove();
    }
  });
});
