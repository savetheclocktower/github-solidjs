import { fireEvent } from '@solidjs/testing-library';
import moment from 'moment';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import Commit from '../../lib/models/commit';
import Remote, { NULL_REMOTE } from '../../lib/models/remote';
import Repository from '../../lib/models/repository';
import { commandName } from '../../lib/package-config';
import CommitDetailView from '../../lib/views/commit-detail-view';

import { commitBuilder } from '../builder/commit';
import { assert, buildRepository, cloneRepository, dedentJs, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CommitDetailView>;

// Port changes: the view passes only `repository`, `itemType`, and `refEditor`
// through to its MultiFilePatchController (no blanket prop forwarding), so
// "passes unrecognized props" checks that `refEditor` arrives. `itemType` is
// checked by its effect on the embedded diff. `getAuthorInfo` is no longer a
// method; its cases read the rendered author line.

describe('CommitDetailView', () => {
  let repository: Repository;

  beforeEach(async () => {
    jasmine.useRealClock();
    repository = await buildRepository(await cloneRepository('multiple-commits'));
  });

  /** A commit whose diff has one file with one hunk. */
  function withDiff() {
    return commitBuilder().setMultiFileDiff((mfp) =>
      mfp.addFilePatch((fp) => {
        fp.setOldFile((f) => f.path('file.txt'));
        fp.addHunk((h) => h.unchanged('0000').added('0001').deleted('0002'));
      })
    );
  }

  function build(overrides: Partial<Props> = {}) {
    let [props, setProps] = createStore<Props>({
      repository,
      commit: withDiff().build(),
      currentRemote: new Remote('origin', 'git@github.com:atom/github'),
      messageCollapsible: false,
      messageOpen: true,
      isCommitPushed: true,
      itemType: 'CommitDetailItem',
      destroy: () => {},
      toggleMessage: () => {},
      surfaceCommit: () => {},
      ...overrides
    } as Props);
    let result = renderWithPulsar(() => <CommitDetailView {...props} />);
    let find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      result.container.querySelector<T>(selector);
    let findAll = (selector: string) => Array.from(result.container.querySelectorAll<HTMLElement>(selector));
    return { ...result, setProps, find, findAll };
  }

  it('has a MultiFilePatchController that its itemType set', () => {
    let { find } = build({ itemType: 'CommitDetailItem' });
    // In a CommitDetailItem, the file headers have no staging buttons.
    assert.isNotNull(find('.github-FilePatchView-header'));
    assert.isNull(find('.github-FilePatchView-header .btn-group'));
  });

  it('passes refEditor through to the embedded diff', async () => {
    let refEditor = jasmine.createSpy('refEditor');
    build({ refEditor } as Partial<Props>);
    await waitForCondition(() => refEditor.wasCalled, 'editor reported');
    assert.isTrue(typeof refEditor.mostRecentCall.args[0].getText === 'function');
  });

  it('renders commit details properly', () => {
    let commit = withDiff()
      .sha('420')
      .addAuthor('very@nice.com', 'Forthe Win')
      .authorDate(moment().subtract(2, 'days').unix())
      .messageSubject('subject')
      .messageBody('body')
      .build();
    let { find } = build({ commit });

    assert.strictEqual(find('.github-CommitDetailView-title')!.textContent, 'subject');
    assert.strictEqual(find('.github-CommitDetailView-moreText')!.textContent, 'body');
    assert.strictEqual(find('.github-CommitDetailView-metaText')!.textContent, 'Forthe Win committed 2 days ago');
    assert.strictEqual(find('.github-CommitDetailView-sha')!.textContent, '420');
    assert.strictEqual(
      find<HTMLAnchorElement>('.github-CommitDetailView-sha a')!.getAttribute('href'),
      'https://github.com/atom/github/commit/420'
    );
    assert.strictEqual(
      find('img.github-RecentCommit-avatar')!.getAttribute('src'),
      'https://avatars.githubusercontent.com/u/e?email=very%40nice.com&s=32'
    );
  });

  it('renders multiple avatars for co-authored commit', () => {
    let commit = withDiff()
      .addAuthor('blaze@it.com', 'blaze')
      .addCoAuthor('two@coauthor.com', 'two')
      .addCoAuthor('three@coauthor.com', 'three')
      .build();
    let { findAll } = build({ commit });
    assert.deepEqual(
      findAll('img.github-RecentCommit-avatar').map((img) => img.getAttribute('src')),
      [
        'https://avatars.githubusercontent.com/u/e?email=blaze%40it.com&s=32',
        'https://avatars.githubusercontent.com/u/e?email=two%40coauthor.com&s=32',
        'https://avatars.githubusercontent.com/u/e?email=three%40coauthor.com&s=32'
      ]
    );
  });

  it('handles noreply email addresses', () => {
    let commit = withDiff().addAuthor('1234+username@users.noreply.github.com', 'noreply').build();
    let { find } = build({ commit });
    assert.strictEqual(
      find('img.github-CommitDetailView-avatar')!.getAttribute('src'),
      'https://avatars.githubusercontent.com/u/1234?s=32'
    );
  });

  describe('dotcom link rendering', () => {
    let shaElement = (h: ReturnType<typeof build>) => h.find('.github-CommitDetailView-sha')!;

    it('renders a link to GitHub', () => {
      let h = build({
        commit: withDiff().sha('0123').build(),
        currentRemote: new Remote('dotcom', 'git@github.com:atom/github'),
        isCommitPushed: true
      });
      let link = shaElement(h).querySelector('a')!;
      assert.strictEqual(link.textContent, '0123');
      assert.strictEqual(link.getAttribute('href'), 'https://github.com/atom/github/commit/0123');
    });

    it('omits the link if there is no current remote', () => {
      let h = build({ commit: withDiff().sha('0123').build(), currentRemote: NULL_REMOTE, isCommitPushed: true });
      assert.isNull(shaElement(h).querySelector('a'));
      assert.strictEqual(shaElement(h).textContent, '0123');
    });

    it('omits the link if the current remote is not a GitHub remote', () => {
      let h = build({
        commit: withDiff().sha('0123').build(),
        currentRemote: new Remote('elsewhere', 'git@somehost.com:atom/github'),
        isCommitPushed: true
      });
      assert.isNull(shaElement(h).querySelector('a'));
      assert.strictEqual(shaElement(h).textContent, '0123');
    });

    it('omits the link if the commit is not pushed', () => {
      let h = build({
        commit: withDiff().sha('0123').build(),
        currentRemote: new Remote('dotcom', 'git@github.com:atom/github'),
        isCommitPushed: false
      });
      assert.isNull(shaElement(h).querySelector('a'));
      assert.strictEqual(shaElement(h).textContent, '0123');
    });
  });

  describe('the author line', () => {
    let authorLine = (commit: Commit) => {
      let { find } = build({ commit });
      return find('.github-CommitDetailView-metaText')!.textContent!.replace(/ committed .*$/, '');
    };

    it('shows only the author when there are no co-authors', () => {
      let commit = withDiff().addAuthor('steven@universe.com', 'Steven Universe').build();
      assert.strictEqual(authorLine(commit), 'Steven Universe');
    });

    it('shows the author and the co-author when there is one', () => {
      let commit = withDiff()
        .addAuthor('ruby@universe.com', 'Ruby')
        .addCoAuthor('sapphire@thecrystalgems.party', 'Sapphire')
        .build();
      assert.strictEqual(authorLine(commit), 'Ruby and Sapphire');
    });

    it('shows the author and the number of co-authors when there are several', () => {
      let commit = withDiff()
        .addAuthor('amethyst@universe.com', 'Amethyst')
        .addCoAuthor('peri@youclods.horse', 'Peridot')
        .addCoAuthor('p@pinkhair.club', 'Pearl')
        .build();
      assert.strictEqual(authorLine(commit), 'Amethyst and 2 others');
    });
  });

  describe('commit message collapsibility', () => {
    let shortMessage = dedentJs`
      if every pork chop was perfect...

      we wouldn't have hot dogs!
      🌭🌭🌭🌭🌭🌭🌭
    `;

    let longMessage = 'this message is really really really\n';
    while (longMessage.length < Commit.LONG_MESSAGE_THRESHOLD) {
      longMessage += 'really really really really really really\n';
    }
    longMessage += 'really really long.';

    describe('when messageCollapsible is false', () => {
      let h: ReturnType<typeof build>;
      beforeEach(() => {
        h = build({ commit: withDiff().messageBody(shortMessage).build(), messageCollapsible: false });
      });

      it('renders the full message body', () => {
        assert.strictEqual(h.find('.github-CommitDetailView-moreText')!.textContent, shortMessage);
      });

      it('does not render a button', () => {
        assert.isNull(h.find('.github-CommitDetailView-moreButton'));
      });
    });

    describe('when messageCollapsible is true and messageOpen is false', () => {
      let h: ReturnType<typeof build>;
      beforeEach(() => {
        h = build({
          commit: withDiff().messageBody(longMessage).build(),
          messageCollapsible: true,
          messageOpen: false
        });
      });

      it('renders an abbreviated commit message', () => {
        let messageText = h.find('.github-CommitDetailView-moreText')!.textContent!;
        assert.notStrictEqual(messageText, longMessage);
        assert.isTrue(messageText.length <= Commit.LONG_MESSAGE_THRESHOLD);
      });

      it('renders a button to reveal the rest of the message', () => {
        let buttons = h.findAll('.github-CommitDetailView-moreButton');
        assert.lengthOf(buttons, 1);
        assert.strictEqual(buttons[0].textContent, 'Show More');
      });
    });

    describe('when messageCollapsible is true and messageOpen is true', () => {
      let h: ReturnType<typeof build>;
      let toggleMessage: jasmine.Spy;
      beforeEach(() => {
        toggleMessage = jasmine.createSpy('toggleMessage');
        h = build({
          commit: withDiff().messageBody(longMessage).build(),
          messageCollapsible: true,
          messageOpen: true,
          toggleMessage
        });
      });

      it('renders the full message', () => {
        assert.strictEqual(h.find('.github-CommitDetailView-moreText')!.textContent, longMessage);
      });

      it('renders a button to collapse the message text', () => {
        let buttons = h.findAll('.github-CommitDetailView-moreButton');
        assert.lengthOf(buttons, 1);
        assert.strictEqual(buttons[0].textContent, 'Show Less');
      });

      it('the button calls toggleMessage when clicked', () => {
        fireEvent.click(h.find('.github-CommitDetailView-moreButton')!);
        assert.isTrue(toggleMessage.wasCalled);
      });
    });
  });

  describe('keyboard bindings', () => {
    it('surfaces the recent commit on github:surface', () => {
      let surfaceCommit = jasmine.createSpy('surfaceCommit');
      let { find } = build({ surfaceCommit });
      atom.commands.dispatch(find('.github-CommitDetailView')!, commandName('surface'));
      assert.isTrue(surfaceCommit.wasCalled);
    });

    it('surfaces from the embedded MultiFilePatchView', () => {
      let surfaceCommit = jasmine.createSpy('surfaceCommit');
      let { find } = build({ surfaceCommit });
      atom.commands.dispatch(find('.github-FilePatchView')!, commandName('surface'));
      assert.isTrue(surfaceCommit.wasCalled);
    });
  });
});
