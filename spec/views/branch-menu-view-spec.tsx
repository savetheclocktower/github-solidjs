import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import BranchMenuView from '../../lib/views/branch-menu-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// The rest of the menu is covered through the status bar tile, in the
// StatusBarTileController spec.

describe('BranchMenuView', () => {
  it('cancels new branch creation', () => {
    let currentBranch = new Branch('master', NULL_BRANCH, NULL_BRANCH, true);
    let { container } = renderWithPulsar(() => (
      <BranchMenuView branches={new BranchSet([currentBranch] as never)} currentBranch={currentBranch} checkout={() => {}} />
    ));
    let find = (selector: string) => container.querySelector<HTMLElement>(selector)!;

    find('.github-BranchMenuView-button').click();
    assert.isFalse(find('.github-BranchMenuView-editor').classList.contains('hidden'));

    atom.commands.dispatch(find('.github-BranchMenuView-editor atom-text-editor'), 'core:cancel');
    assert.isTrue(find('.github-BranchMenuView-editor').classList.contains('hidden'));
    assert.isFalse(find('.github-BranchMenuView-select').classList.contains('hidden'));
  });
});
