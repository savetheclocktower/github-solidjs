import { fireEvent } from '@solidjs/testing-library';

import ErrorView from '../../lib/views/error-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

describe('ErrorView', () => {
  // Retry and logout buttons appear only for the props given.
  function build(props: Partial<Parameters<typeof ErrorView>[0]> = { retry: () => {}, logout: () => {} }) {
    let { container } = renderWithPulsar(() => (
      <ErrorView title="zomg" descriptions={['something', 'went', 'wrong']} preformatted={false} {...props} />
    ));
    return container;
  }

  it('renders title', () => {
    assert.strictEqual(build().querySelector('.github-Message-title')!.textContent, 'zomg');
  });

  it('renders descriptions', () => {
    let descriptions = Array.from(build().querySelectorAll('p.github-Message-description'), (el) => el.textContent);
    assert.deepEqual(descriptions, ['something', 'went', 'wrong']);
  });

  it('renders preformatted descriptions', () => {
    let container = build({ preformatted: true, descriptions: ['abc\ndef', 'ghi\njkl'] });
    assert.deepEqual(Array.from(container.querySelectorAll('pre.github-Message-description'), (el) => el.textContent), ['abc\ndef', 'ghi\njkl']);
  });

  it('renders retry button if retry prop is passed', () => {
    let retry = jasmine.createSpy('retry');
    let button = build({ retry }).querySelector('.btn-primary')!;
    assert.strictEqual(button.textContent, 'Try Again');
    assert.strictEqual(retry.callCount, 0);
    fireEvent.click(button);
    assert.strictEqual(retry.callCount, 1);
  });

  it('does not render retry button if retry prop is not passed', () => {
    assert.isNull(build({ logout: () => {} }).querySelector('.btn-primary'));
  });

  it('renders logout button if logout prop is passed', () => {
    let logout = jasmine.createSpy('logout');
    let button = build({ logout }).querySelector('.btn-logout')!;
    assert.strictEqual(button.textContent, 'Logout');
    fireEvent.click(button);
    assert.strictEqual(logout.callCount, 1);
  });

  it('does not render logout button if logout prop is not passed', () => {
    assert.isNull(build({ retry: () => {} }).querySelector('.btn-logout'));
  });
});
