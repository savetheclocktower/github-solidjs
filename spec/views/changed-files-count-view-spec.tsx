import ChangedFilesCountView from '../../lib/views/changed-files-count-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Dropped: "records an event on click" (telemetry removed).

describe('ChangedFilesCountView', () => {
  let build = (props: { changedFilesCount?: number; mergeConflictsPresent?: boolean } = {}) =>
    renderWithPulsar(() => <ChangedFilesCountView changedFilesCount={0} didClick={() => {}} {...props} />).container;

  it('renders diff icon', () => {
    assert.isNotNull(build().querySelector('.icon-git-commit'));
  });

  it('renders merge conflict icon if there is a merge conflict', () => {
    assert.isNull(build().querySelector('.icon-alert'));
    assert.isNotNull(build({ mergeConflictsPresent: true }).querySelector('.icon-alert'));
  });

  it('renders singular count for one file', () => {
    assert.include(build({ changedFilesCount: 1 }).textContent!, 'Git (1)');
  });

  it('renders multiple count if more than one file', () => {
    assert.include(build({ changedFilesCount: 2 }).textContent!, 'Git (2)');
  });
});
