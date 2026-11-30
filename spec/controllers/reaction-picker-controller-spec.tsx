import { fireEvent } from '@solidjs/testing-library';

import ReactionPickerController from '../../lib/controllers/reaction-picker-controller';
import { reactionTypeToEmoji } from '../../lib/helpers';

import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: these click the rendered picker's buttons instead of calling
// the view's props, and `tooltipHolder` is an accessor instead of a
// `RefHolder`. Dropped: "passes props" (the props are typed now).

describe('ReactionPickerController', () => {
  function build(
    viewerReacted: Array<keyof typeof reactionTypeToEmoji> = [],
    tooltip: { dispose: jasmine.Spy } | null = { dispose: jasmine.createSpy('dispose') }
  ) {
    let addReaction = jasmine.createSpy('addReaction').andReturn(Promise.resolve());
    let removeReaction = jasmine.createSpy('removeReaction').andReturn(Promise.resolve());
    let result = renderWithPulsar(() => (
      <ReactionPickerController
        addReaction={addReaction}
        removeReaction={removeReaction}
        viewerReacted={viewerReacted as never}
        tooltipHolder={() => (tooltip ?? undefined) as never}
      />
    ));
    let button = (content: keyof typeof reactionTypeToEmoji) =>
      Array.from(result.container.querySelectorAll<HTMLButtonElement>('.github-ReactionPicker-reaction')).find(
        (b) => b.textContent === reactionTypeToEmoji[content]
      )!;
    return { ...result, addReaction, removeReaction, tooltip, button };
  }

  it('renders a button for each reaction, marking those the viewer chose', () => {
    let { container, button } = build(['HEART']);
    assert.lengthOf(
      container.querySelectorAll('.github-ReactionPicker-reaction'),
      Object.keys(reactionTypeToEmoji).length
    );
    assert.isTrue(button('HEART').classList.contains('selected'));
    assert.isFalse(button('THUMBS_UP').classList.contains('selected'));
  });

  it('adds a reaction, then closes the tooltip', async () => {
    let { addReaction, removeReaction, tooltip, button } = build();
    fireEvent.click(button('THUMBS_UP'));
    assert.isTrue(addReaction.wasCalled);
    assert.deepEqual(addReaction.mostRecentCall.args, ['THUMBS_UP']);
    assert.isFalse(removeReaction.wasCalled);
    await waitForCondition(() => tooltip!.dispose.wasCalled, 'the tooltip to close');
  });

  it('removes a reaction, then closes the tooltip', async () => {
    let { addReaction, removeReaction, tooltip, button } = build(['THUMBS_DOWN']);
    fireEvent.click(button('THUMBS_DOWN'));
    assert.deepEqual(removeReaction.mostRecentCall.args, ['THUMBS_DOWN']);
    assert.isFalse(addReaction.wasCalled);
    await waitForCondition(() => tooltip!.dispose.wasCalled, 'the tooltip to close');
  });

  it('does not close the tooltip until the reaction is done', async () => {
    let { addReaction, tooltip, button } = build();
    let finish!: () => void;
    addReaction.andReturn(new Promise<void>((resolve) => (finish = resolve)));
    fireEvent.click(button('ROCKET'));
    await Promise.resolve();
    assert.isFalse(tooltip!.dispose.wasCalled);
    finish();
    await waitForCondition(() => tooltip!.dispose.wasCalled, 'the tooltip to close');
  });

  it('copes with no tooltip showing', async () => {
    let { addReaction, button } = build([], null);
    fireEvent.click(button('LAUGH'));
    assert.deepEqual(addReaction.mostRecentCall.args, ['LAUGH']);
    await Promise.resolve();
  });
});
