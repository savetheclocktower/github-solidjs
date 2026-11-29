import { fireEvent } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import Issueish from '../../lib/models/issueish';
import IssueishListView from '../../lib/views/issueish-list-view';

import { pullRequestResult } from '../issueish-fakes';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: an Issueish reads its check runs from its own search result
// (no per-item accumulator), and what the original read from the Accordion's
// props is read from the DOM.

const issueish = (number: number, states: string[] | null) => new Issueish(pullRequestResult({ number, states }) as never);

describe('IssueishListView', () => {
  let allGreen: Issueish;
  let mixed: Issueish;
  let allRed: Issueish;
  let noStatus: Issueish;

  beforeEach(() => {
    allGreen = issueish(1, ['SUCCESS', 'SUCCESS', 'SUCCESS']);
    mixed = issueish(2, ['SUCCESS', 'PENDING', 'FAILURE']);
    allRed = issueish(3, ['FAILURE', 'ERROR', 'FAILURE']);
    noStatus = issueish(4, null);
  });

  function build(props: Partial<Parameters<typeof IssueishListView>[0]> = {}) {
    let { container } = renderWithPulsar(() => (
      <IssueishListView
        title="aaa"
        isLoading={true}
        total={0}
        issueishes={[]}
        error={undefined}
        onIssueishClick={async () => ({})}
        onMoreClick={() => {}}
        openReviews={() => {}}
        openOnGitHub={async () => {}}
        showActionsMenu={() => {}}
        {...props}
      />
    ));
    let find = (selector: string) => container.querySelector<HTMLElement>(selector);
    let items = () => Array.from(container.querySelectorAll<HTMLElement>('.github-Accordion-listItem'));
    let statusOf = (item: HTMLElement) => item.querySelector('.github-IssueishList-item--status')!;
    return { container, find, items, statusOf };
  }

  it('sets the accordion title to the search name', () => {
    assert.strictEqual(build({ title: 'the search name' }).find('.github-Accordion--leftTitle')!.textContent, 'the search name');
  });

  describe('while loading', () => {
    it('shows its accordion as loading', () => {
      assert.isNotNull(build().find('.github-IssueishList-loading'));
    });

    it('lists no results', () => {
      assert.lengthOf(build().items(), 0);
    });
  });

  describe('with empty results', () => {
    it('uses a custom empty component if one is provided', () => {
      let { find } = build({ isLoading: false, emptyComponent: () => <div class="custom" /> });
      assert.isNotNull(find('.custom'));
    });

    it('renders an error tile if an error is present', () => {
      spyOn(console, 'error');
      let { find } = build({ isLoading: false, error: new Error('error') });
      assert.isNotNull(find('.github-QueryErrorTile'));
    });
  });

  describe('with nonempty results', () => {
    it('passes its results to the accordion', () => {
      let { items } = build({ isLoading: false, total: 3, issueishes: [allGreen, mixed, allRed] });
      assert.deepEqual(
        items().map((item) => item.querySelector('.github-IssueishList-item--number')!.textContent),
        ['#1', '#2', '#3']
      );
    });

    it('renders a check if all status checks are successful', () => {
      let { items, statusOf } = build({ isLoading: false, total: 1, issueishes: [allGreen] });
      assert.isTrue(statusOf(items()[0]).classList.contains('icon-check'));
    });

    it('renders an x if all status checks have failed', () => {
      let { items, statusOf } = build({ isLoading: false, total: 1, issueishes: [allRed] });
      assert.isTrue(statusOf(items()[0]).classList.contains('icon-x'));
    });

    it('renders a donut chart if status checks are mixed', () => {
      let { items } = build({ isLoading: false, total: 1, issueishes: [mixed] });
      let rings = Array.from(items()[0].querySelectorAll('circle[class^="donut-ring-"]'), (c) => c.getAttribute('class'));
      assert.deepEqual(rings.sort(), ['donut-ring-failure', 'donut-ring-pending', 'donut-ring-success']);
    });

    it('renders a dash when no status checks are present', () => {
      let { items, statusOf } = build({ isLoading: false, total: 1, issueishes: [noStatus] });
      assert.isTrue(statusOf(items()[0]).classList.contains('icon-dash'));
    });

    it('calls its onIssueishClick handler when an item is clicked', () => {
      let onIssueishClick = jasmine.createSpy('onIssueishClick').andReturn(Promise.resolve({}));
      let { items } = build({ isLoading: false, total: 3, issueishes: [allGreen, mixed, allRed], onIssueishClick });
      fireEvent.click(items()[1]);
      assert.strictEqual(onIssueishClick.mostRecentCall.args[0], mixed);
    });

    it('calls its onMoreClick handler when a "more" component is clicked', () => {
      let onMoreClick = jasmine.createSpy('onMoreClick');
      let { find } = build({ isLoading: false, total: 5, issueishes: [allGreen], onMoreClick });
      fireEvent.click(find('.github-IssueishList-more a')!);
      assert.isTrue(onMoreClick.wasCalled);
    });

    it('calls its `showActionsMenu` handler when the menu icon is clicked', () => {
      let showActionsMenu = jasmine.createSpy('showActionsMenu');
      let onIssueishClick = jasmine.createSpy('onIssueishClick').andReturn(Promise.resolve({}));
      let { items } = build({ isLoading: false, total: 3, issueishes: [allGreen, mixed, allRed], showActionsMenu, onIssueishClick });
      fireEvent.click(items()[1].querySelector('.github-IssueishList-item--menu')!);
      assert.strictEqual(showActionsMenu.mostRecentCall.args[0], mixed);
      // The click doesn't also open the item.
      assert.isFalse(onIssueishClick.wasCalled);
    });
  });

  it('renders review button only if needed', () => {
    let openReviews = jasmine.createSpy('openReviews');
    let [needReviewsButton, setNeedReviewsButton] = createSignal(false);
    let { container } = renderWithPulsar(() => (
      <IssueishListView
        title="aaa"
        isLoading={false}
        total={1}
        issueishes={[allGreen]}
        error={undefined}
        needReviewsButton={needReviewsButton()}
        onIssueishClick={async () => ({})}
        openReviews={openReviews}
        openOnGitHub={async () => {}}
        showActionsMenu={() => {}}
      />
    ));
    let button = () => container.querySelector('.github-IssueishList-openReviewsButton');
    assert.isNull(button());
    setNeedReviewsButton(true);
    assert.isNotNull(button());
    fireEvent.click(button()!);
    assert.isTrue(openReviews.wasCalled);
  });
});
