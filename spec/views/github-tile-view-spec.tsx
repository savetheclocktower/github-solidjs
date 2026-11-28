import { fireEvent } from '@solidjs/testing-library';

import GithubTileView from '../../lib/views/github-tile-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Dropped: "records an event on click" (telemetry removed).

describe('GithubTileView', () => {
  let didClick: jasmine.Spy;
  let container: HTMLElement;

  beforeEach(() => {
    didClick = jasmine.createSpy('didClick');
    ({ container } = renderWithPulsar(() => <GithubTileView didClick={didClick} />));
  });

  it('renders github icon and text', () => {
    assert.isNotNull(container.querySelector('.icon-mark-github'));
    assert.include(container.textContent!, 'GitHub');
  });

  it('calls props.didClick when clicked', () => {
    fireEvent.click(container.querySelector('.github-StatusBarTile')!);
    assert.strictEqual(didClick.callCount, 1);
  });
});
