import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps, JSX } from 'solid-js';

import FilePatchMetaView from '../../lib/views/file-patch-meta-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof FilePatchMetaView>;

describe('FilePatchMetaView', () => {
  function build(overrides: Partial<Props> = {}, children: () => JSX.Element = () => <div />) {
    let result = renderWithPulsar(() => (
      <FilePatchMetaView
        title=""
        actionIcon="icon-move-up"
        actionText="action"
        action={() => {}}
        itemType="ChangedFileItem"
        {...overrides}
      >
        {children()}
      </FilePatchMetaView>
    ));
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    return { ...result, find };
  }

  it('renders the title', () => {
    let { find } = build({ title: 'Yes' });
    assert.strictEqual(find('.github-FilePatchView-metaTitle')!.textContent, 'Yes');
  });

  it('renders a control button with the correct text and callback', () => {
    let action = jasmine.createSpy('action');
    let { find } = build({ action, actionText: 'do the thing', actionIcon: 'icon-move-down' });

    let button = find('button.icon-move-down')!;
    assert.strictEqual(button.textContent, 'do the thing');

    fireEvent.click(button);
    assert.isTrue(action.wasCalled);
  });

  it('renders child elements as details', () => {
    let { find } = build({}, () => <div class="child" />);
    assert.isNotNull(find('.github-FilePatchView-metaDetails .child'));
  });

  for (let itemType of ['CommitDetailItem', 'IssueishDetailItem']) {
    it(`omits controls when rendered in a ${itemType}`, () => {
      let { find } = build({ itemType });
      assert.isNotNull(find('.github-FilePatchView-metaDetails'));
      assert.isNull(find('.github-FilePatchView-metaControls'));
    });
  }
});
