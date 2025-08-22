import { For, Match, Show, Switch, createEffect } from 'solid-js';

import moment from 'moment';
import cx from 'classnames';
import * as Emoji from 'node-emoji';
const { emojify } = Emoji;

import Commands, { Command } from '../atom/commands';

import TimeAgo from './time-ago';
// import { FocusManager } from '../hooks/use-focus-management';

// import { focus as commitViewFocus } from './commit-view';
import { Clipboard, CommandRegistry } from 'atom';
import Commit from '../models/commit';

export const focus = {
  states: {
    RECENT_COMMIT: Symbol('recent_commit')
  }
};

// focus.firstFocus = focus.states.RECENT_COMMIT;
// focus.lastFocus = focus.states.RECENT_COMMIT;

interface RecentCommitViewProps {
  clipboard: Clipboard;
  commands: CommandRegistry;

  commit: Commit;

  isMostRecent: boolean;
  isSelected: boolean;

  openCommit(): unknown;
  undoLastCommit(): unknown;
}

function RecentCommitView(props: RecentCommitViewProps) {
  let refRoot: HTMLLIElement | undefined;

  // const setFocus = (focus) => {
  //   if (focus === focus.RECENT_COMMIT) {
  //     return refRoot;
  //   }
  //   return false;
  // };
  //
  // const getFocus = (element) => {
  //   if (!refRoot) return false;
  //   return refRoot.contains(element) ?
  //     focus.states.RECENT_COMMIT :
  //     false;
  // };
  //
  // const advanceFocusFrom = (currentFocus) => {
  //   if (currentFocus === focus.states.RECENT_COMMIT) {
  //     return focus.states.RECENT_COMMIT;
  //   }
  //   return null;
  // };
  //
  // const retreatFocusFrom = (currentFocus) => {
  //   if (currentFocus === focus.RECENT_COMMIT) {
  //     return commitViewFocus.lastFocus;
  //   }
  //   return null;
  // };
  //
  // let focusManager = new FocusManager(refRoot);
  // focusManager.setOverrides({
  //   setFocus,
  //   getFocus,
  //   advanceFocusFrom,
  //   retreatFocusFrom
  // });

  createEffect((wasSelected) => {
    if (props.isSelected && !wasSelected) {
      // @ts-ignore Proprietary!
      refRoot.scrollIntoViewIfNeeded(false);
    }
    return props.isSelected;
  }, false);

  let classNames = cx('github-RecentCommit', {
    'most-recent': props.isMostRecent,
    'is-selected': props.isSelected
  });

  const undoLastCommit = (event) => {
    event.stopPropagation();
    props.undoLastCommit();
  };

  let coAuthors = () => props.commit.getCoAuthors();
  let authors = () => [props.commit.getAuthor(), ...coAuthors()];

  let authorMoment = () => moment(props.commit.getAuthorDate() * 1000);

  const copyCommitSha = event => {
    event.stopPropagation();
    props.clipboard.write(props.commit.sha ?? '');
  };

  const copyCommitSubject = event => {
    event.stopPropagation();
    props.clipboard.write(props.commit.messageSubject ?? '');
  };

  return (
    <li
      ref={refRoot}
      class={classNames}
      onClick={props.openCommit}
    >
      <Commands registry={props.commands} target={refRoot}>
        <Command command="github-solidjs:copy-commit-sha" callback={copyCommitSha} />
        <Command command="github-solidjs:copy-commit-subject" callback={copyCommitSubject} />
      </Commands>

      <span class="github-RecentCommit-authors">
        <For each={authors()}>
          {(author) => (
            <img class="github-RecentCommit-avatar"
              src={author.getAvatarUrl()}
              title={author.getEmail()}
              alt={`${author.getEmail()}’s avatar`}
            />
          )}
        </For>
      </span>
      <span
        class="github-RecentCommit-message"
        title={emojify(props.commit.getFullMessage())}>
        {emojify(props.commit.getMessageSubject())}
      </span>
      <Show when={props.isMostRecent}>
        <button
          class="btn github-RecentCommit-undoButton"
          onClick={undoLastCommit}>
          Undo
        </button>
      </Show>
      <TimeAgo
        class="github-RecentCommit-time"
        type="time"
        displayStyle="short"
        time={authorMoment().toDate()}
        title={authorMoment().format('MMM Do, YYYY')}
      />
    </li>
  );
}


interface RecentCommitsViewProps {
  // Model state
  commits: Commit[];
  isLoading: boolean;
  selectedCommitSha: string;

  // Atom environment
  clipboard: Clipboard;
  commands: CommandRegistry;

  // Action methods
  openCommit(options: { sha: string, preserveFocus?: boolean }): unknown;
  undoLastCommit(): unknown;
  selectNextCommit(): unknown;
  selectPreviousCommit(): unknown;
}

export default function RecentCommitsView(props: RecentCommitsViewProps) {
  let refRoot: HTMLDivElement | undefined;

  // const setFocus = (focus) => {
  //   if (focus === RecentCommitsView.focus.RECENT_COMMIT) {
  //     refRoot?.focus();
  //     return true;
  //   }
  //   return false;
  // };
  //
  // const getFocus = (element) => {
  //   if (refRoot?.contains(element) ?? false) {
  //     return RecentCommitsView.focus.RECENT_COMMIT;
  //   }
  //   return null;
  // };
  //
  // const advanceFocusFrom = (focus) => {
  //   if (focus === RecentCommitsView.focus.RECENT_COMMIT) {
  //     return Promise.resolve(focus);
  //   }
  //
  //   return Promise.resolve(null);
  // };
  //
  // const retreatFocusFrom = (focus) => {
  //   if (focus === RecentCommitsView.focus.RECENT_COMMIT) {
  //     return Promise.resolve(CommitView.lastFocus);
  //   }
  //   return Promise.resolve(null);
  // };

  const openSelectedCommit = () => {
    return props.openCommit({
      sha: props.selectedCommitSha,
      preserveFocus: false
    });
  };

  const openCommit = (commit: Commit) => {
    props.openCommit({
      sha: commit.getSha(),
      preserveFocus: true
    });
  };

  return (
    <div class="github-RecentCommits" tabIndex="-1" ref={refRoot}>
      <Commands registry={props.commands} target={refRoot}>
        <Command command="core:move-down" callback={props.selectNextCommit} />
        <Command command="core:move-up" callback={props.selectPreviousCommit} />
        <Command command="github-solidjs:dive" callback={openSelectedCommit} />
      </Commands>
      <Switch>
        <Match when={props.commits.length === 0}>
          <div class="github-RecentCommits-message">
            {props.isLoading ? 'Recent commits' : 'Make your first commit'}
          </div>
        </Match>
        <Match when={props.commits.length > 0}>
          <ul class="github-RecentCommits-list">
            <For each={props.commits}>
              {(commit, i) => (
                <RecentCommitView
                  commands={props.commands}
                  clipboard={props.clipboard}
                  isMostRecent={i() === 0}
                  commit={commit}
                  undoLastCommit={props.undoLastCommit}
                  openCommit={() => openCommit(commit)}
                  isSelected={props.selectedCommitSha === commit.getSha()}
                />
              )}
            </For>
          </ul>
        </Match>
      </Switch>
    </div>
  );
}

RecentCommitsView.focus = {
  RECENT_COMMIT: Symbol('recent_commit')
};

RecentCommitsView.firstFocus = RecentCommitsView.focus.RECENT_COMMIT;
RecentCommitsView.lastFocus = RecentCommitsView.focus.RECENT_COMMIT;
