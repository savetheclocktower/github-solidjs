import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';
import RemoteSelectorView from '../../lib/views/remote-selector-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof RemoteSelectorView>;

describe('RemoteSelectorView', () => {
  function build(overrides: Partial<Props> = {}) {
    let props: Props = {
      remotes: new RemoteSet(),
      currentBranch: NULL_BRANCH as never,
      selectRemote: () => {},
      ...overrides
    };
    let result = renderWithPulsar(() => <RemoteSelectorView {...props} />);
    let buttons = () => Array.from(result.container.querySelectorAll<HTMLButtonElement>('li button'));
    return { ...result, buttons };
  }

  it('shows the current branch name', () => {
    let { container } = build({ currentBranch: new Branch('aaa') });
    assert.strictEqual(container.querySelector('strong')!.textContent, 'aaa');
  });

  it('renders each remote', () => {
    let remote0 = new Remote('zero', 'git@github.com:aaa/bbb.git');
    let remote1 = new Remote('one', 'git@github.com:ccc/ddd.git');
    let selectRemote = jasmine.createSpy('selectRemote');
    let { buttons } = build({ remotes: new RemoteSet([remote0, remote1]), selectRemote });

    let [zero, one] = buttons();
    assert.lengthOf(buttons(), 2);

    assert.strictEqual(zero.textContent, 'zero (aaa/bbb)');
    fireEvent.click(zero);
    let [event0, chosen0] = selectRemote.mostRecentCall.args;
    assert.isTrue(event0 instanceof MouseEvent);
    assert.strictEqual(chosen0, remote0);

    assert.strictEqual(one.textContent, 'one (ccc/ddd)');
    fireEvent.click(one);
    assert.strictEqual(selectRemote.mostRecentCall.args[1], remote1);
  });
});
