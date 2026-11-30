import { fireEvent } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import EmojiReactionsController from '../../lib/controllers/emoji-reactions-controller';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: the original called the view's `addReaction` and
// `removeReaction` props against a Relay environment; these click the rendered
// reaction buttons against a fake GitHub. Errors go to Pulsar's notifications
// instead of a `reportRelayError` prop. Dropped: "passes props" (the props are
// typed now). Added: the controller shows the reaction groups each mutation
// returns, until the reactable is replaced (Relay did that through its store).

type Group = { content: string; viewerHasReacted: boolean; reactors: { totalCount: number } };

const group = (content: string, totalCount: number, viewerHasReacted = false): Group => ({
  content,
  viewerHasReacted,
  reactors: { totalCount }
});

function reactable(id: string, reactionGroups: Group[]) {
  return { id, reactionGroups, viewerCanReact: true };
}

const subjectResponse = (field: string, reactionGroups: Group[]) => () => ({
  data: { [field]: { subject: { reactionGroups } } }
});

describe('EmojiReactionsController', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function build(initial: ReturnType<typeof reactable>) {
    let [current, setCurrent] = createSignal(initial);
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <EmojiReactionsController reactable={current() as never} />
      </GithubClientProvider>
    ));
    let button = (content: string) =>
      result.container.querySelector<HTMLButtonElement>(`.github-EmojiReactions-group.${content.toLowerCase()}`);
    let count = (content: string) => button(content)?.textContent!.trim().split(/\s+/).pop();
    return { ...result, button, count, setReactable: setCurrent };
  }

  it('renders the reactable’s reaction groups', () => {
    fakeGithub();
    let { button, count } = build(reactable('issue0', [group('ROCKET', 2), group('EYES', 1, true)]));
    assert.strictEqual(count('ROCKET'), '2');
    assert.isFalse(button('ROCKET')!.classList.contains('selected'));
    assert.isTrue(button('EYES')!.classList.contains('selected'));
  });

  describe('adding a reaction', () => {
    it('fires the add reaction mutation and shows the updated groups', async () => {
      let github = fakeGithub({
        addReactionMutation: subjectResponse('addReaction', [group('ROCKET', 2, true)])
      });
      let addError = spyOn(atom.notifications, 'addError');
      let { button, count } = build(reactable('issue0', [group('ROCKET', 1)]));

      fireEvent.click(button('ROCKET')!);
      await waitForCondition(() => count('ROCKET') === '2', 'the updated count');

      assert.deepEqual(github.requestsFor('addReactionMutation')[0].variables, {
        input: { subjectId: 'issue0', content: 'ROCKET' }
      });
      assert.isTrue(button('ROCKET')!.classList.contains('selected'));
      assert.isFalse(addError.wasCalled);
    });

    it('reports errors encountered', async () => {
      fakeGithub({ addReactionMutation: () => ({ errors: [{ message: 'oh no' }] }) });
      let addError = spyOn(atom.notifications, 'addError');
      let { button, count } = build(reactable('issue1', [group('EYES', 1)]));

      fireEvent.click(button('EYES')!);
      await waitForCondition(() => addError.wasCalled, 'the error notification');

      let [message, options] = addError.mostRecentCall.args;
      assert.strictEqual(message, 'Unable to add reaction emoji');
      assert.include(options.detail, 'oh no');
      assert.strictEqual(count('EYES'), '1');
    });
  });

  describe('removing a reaction', () => {
    it('fires the remove reaction mutation and shows the updated groups', async () => {
      let github = fakeGithub({
        removeReactionMutation: subjectResponse('removeReaction', [
          group('THUMBS_DOWN', 1, false),
          group('ROCKET', 1)
        ])
      });
      let addError = spyOn(atom.notifications, 'addError');
      let { button, count } = build(reactable('issue0', [group('THUMBS_DOWN', 2, true), group('ROCKET', 1)]));

      fireEvent.click(button('THUMBS_DOWN')!);
      await waitForCondition(() => count('THUMBS_DOWN') === '1', 'the updated count');

      assert.deepEqual(github.requestsFor('removeReactionMutation')[0].variables, {
        input: { subjectId: 'issue0', content: 'THUMBS_DOWN' }
      });
      assert.isFalse(button('THUMBS_DOWN')!.classList.contains('selected'));
      assert.isFalse(addError.wasCalled);
    });

    it('reports errors encountered', async () => {
      fakeGithub({ removeReactionMutation: () => ({ errors: [{ message: 'wtf' }] }) });
      let addError = spyOn(atom.notifications, 'addError');
      let { button } = build(reactable('issue1', [group('CONFUSED', 1, true)]));

      fireEvent.click(button('CONFUSED')!);
      await waitForCondition(() => addError.wasCalled, 'the error notification');

      let [message, options] = addError.mostRecentCall.args;
      assert.strictEqual(message, 'Unable to remove reaction emoji');
      assert.include(options.detail, 'wtf');
    });
  });

  it('drops the mutation’s groups once the reactable is replaced', async () => {
    fakeGithub({
      addReactionMutation: subjectResponse('addReaction', [group('ROCKET', 2, true)])
    });
    let { button, count, setReactable } = build(reactable('issue0', [group('ROCKET', 1)]));

    fireEvent.click(button('ROCKET')!);
    await waitForCondition(() => count('ROCKET') === '2', 'the updated count');

    setReactable(reactable('issue0', [group('ROCKET', 5, true)]));
    assert.strictEqual(count('ROCKET'), '5');
  });
});
