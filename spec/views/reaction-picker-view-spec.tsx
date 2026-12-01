import { fireEvent } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import { reactionTypeToEmoji } from '../../lib/helpers';
import ReactionPickerView from '../../lib/views/reaction-picker-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Content = keyof typeof reactionTypeToEmoji;

describe('ReactionPickerView', () => {
  function build({
    viewerReacted = [] as Content[],
    addReactionAndClose = (() => {}) as (content: Content) => unknown,
    removeReactionAndClose = (() => {}) as (content: Content) => unknown
  } = {}) {
    let [reacted, setReacted] = createSignal(viewerReacted);
    let result = renderWithPulsar(() => (
      <ReactionPickerView
        viewerReacted={reacted() as never}
        addReactionAndClose={addReactionAndClose as never}
        removeReactionAndClose={removeReactionAndClose as never}
      />
    ));
    let buttons = () =>
      Array.from(result.container.querySelectorAll<HTMLButtonElement>('.github-ReactionPicker-reaction'));
    let button = (content: Content) => buttons().find((b) => b.textContent!.includes(reactionTypeToEmoji[content]))!;
    let selected = () => buttons().filter((b) => b.classList.contains('selected')).map((b) => b.textContent);
    return { ...result, buttons, button, selected, setReacted };
  }

  it('renders a button for each known content type', () => {
    let knownTypes = Object.keys(reactionTypeToEmoji) as Content[];
    assert.include(knownTypes, 'THUMBS_UP');

    let { button, buttons } = build();
    for (let contentType of knownTypes) {
      assert.isDefined(button(contentType), `does not include a button for ${contentType}`);
    }
    assert.lengthOf(buttons(), knownTypes.length);
  });

  it('lays the buttons out in rows of four', () => {
    let { container } = build();
    let rows = Array.from(container.querySelectorAll('.github-ReactionPicker-row'));
    let counts = rows.map((row) => row.querySelectorAll('.github-ReactionPicker-reaction').length);
    assert.isTrue(counts.slice(0, -1).every((count) => count === 4));
    assert.isTrue(counts[counts.length - 1] <= 4);
  });

  it('adds the "selected" class to buttons included in viewerReacted', () => {
    let { selected } = build({ viewerReacted: ['THUMBS_UP', 'ROCKET'] });
    assert.sameMembers(selected(), [reactionTypeToEmoji.ROCKET, reactionTypeToEmoji.THUMBS_UP]);
  });

  it('updates the selection when viewerReacted changes', () => {
    let { selected, setReacted } = build({ viewerReacted: ['THUMBS_UP'] });
    setReacted(['HEART']);
    assert.sameMembers(selected(), [reactionTypeToEmoji.HEART]);
  });

  it('calls addReactionAndClose when clicking a reaction button', () => {
    let addReactionAndClose = jasmine.createSpy('addReactionAndClose');
    let { button } = build({ addReactionAndClose });
    fireEvent.click(button('LAUGH'));
    assert.deepEqual(addReactionAndClose.mostRecentCall.args, ['LAUGH']);
  });

  it('calls removeReactionAndClose when clicking a reaction in viewerReacted', () => {
    let addReactionAndClose = jasmine.createSpy('addReactionAndClose');
    let removeReactionAndClose = jasmine.createSpy('removeReactionAndClose');
    let { button } = build({ viewerReacted: ['CONFUSED', 'HEART'], addReactionAndClose, removeReactionAndClose });
    fireEvent.click(button('CONFUSED'));
    assert.deepEqual(removeReactionAndClose.mostRecentCall.args, ['CONFUSED']);
    assert.isFalse(addReactionAndClose.wasCalled);
  });
});
