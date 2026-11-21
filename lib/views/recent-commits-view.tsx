import { Clipboard, CommandEvent, CommandRegistry } from 'atom';
import cx from 'classnames';
import moment from 'moment';
import * as Emoji from 'node-emoji';
import { For, Match, Show, Switch, createEffect } from 'solid-js';

import Commands, { Command } from '../atom/commands';

import { AbstractCommit } from '../models/commit';

import { focusStop } from '../focusable-group';
import { mergeRefs } from '../helpers';

import TimeAgo from './time-ago';

const { emojify } = Emoji;

/** The focus stop for the recent commits list. */
export const RECENT_COMMIT = 'recent-commit';

interface RecentCommitViewProps {
  clipboard: Clipboard;
  commands: CommandRegistry;

  commit: AbstractCommit;

  isMostRecent: boolean;
  isSelected: boolean;

  openCommit(commit: AbstractCommit): unknown;
  undoLastCommit(): unknown;
}

function RecentCommitView(props: RecentCommitViewProps) {
  let refRoot: HTMLLIElement | undefined;

  createEffect((wasSelected) => {
    if (props.isSelected && !wasSelected) {
      // @ts-ignore Proprietary!
      refRoot.scrollIntoViewIfNeeded(false);
    }
    return props.isSelected;
  }, false);

  let classNames = () => (
    cx('github-RecentCommit', {
    'most-recent': props.isMostRecent,
    'is-selected': props.isSelected
    })
  );

  const undoLastCommit = (event: MouseEvent) => {
    event.stopPropagation();
    props.undoLastCommit();
  };

  let coAuthors = () => props.commit.getCoAuthors();
  let authors = () => [props.commit.getAuthor(), ...coAuthors()];

  let authorMoment = () => moment(props.commit.getAuthorDate() * 1000);

  const copyCommitSha = (event: CommandEvent) => {
    event.stopPropagation();
    props.clipboard.write(props.commit.getSha() ?? '');
  };

  const copyCommitSubject = (event: CommandEvent) => {
    event.stopPropagation();
    props.clipboard.write(props.commit.getMessageSubject() ?? '');
  };

  return (
    <li
      ref={refRoot}
      class={classNames()}
      onClick={[props.openCommit, props.commit]}
    >
      <Commands registry={props.commands} target={refRoot}>
        <Command
          command="github-solidjs:copy-commit-sha"
          callback={copyCommitSha}
        />
        <Command
          command="github-solidjs:copy-commit-subject"
          callback={copyCommitSubject}
        />
      </Commands>

      <span class="github-RecentCommit-authors">
        <For each={authors()}>
          {(author) => (
            <img
              class="github-RecentCommit-avatar"
              src={author.getAvatarUrl()}
              title={author.getEmail() ?? undefined}
              alt={`${author.getEmail()}’s avatar`}
            />
          )}
        </For>
      </span>
      <span
        class="github-RecentCommit-message"
        title={emojify(props.commit.getFullMessage())}
      >
        {emojify(props.commit.getMessageSubject())}
      </span>
      <Show when={props.isMostRecent}>
        <button
          class="btn github-RecentCommit-undoButton"
          onClick={undoLastCommit}
        >
          Undo
        </button>
      </Show>
      <TimeAgo
        class="github-RecentCommit-time"
        type="time"
        displayStyle="short"
        time={authorMoment()}
        title={authorMoment().format('MMM Do, YYYY')}
      />
    </li>
  );
}

interface RecentCommitsViewProps {
  // Model state
  commits: AbstractCommit[];
  isLoading: boolean;
  selectedCommitSha: string;

  // Atom environment
  clipboard: Clipboard;
  commands: CommandRegistry;

  // Action methods
  openCommit(options: { sha: string; preserveFocus?: boolean }): unknown;
  undoLastCommit(): unknown;
  selectNextCommit(): unknown;
  selectPreviousCommit(): unknown;
}

export default function RecentCommitsView(props: RecentCommitsViewProps) {
  let refRoot: HTMLDivElement | undefined;

  const openSelectedCommit = () => {
    return props.openCommit({
      sha: props.selectedCommitSha,
      preserveFocus: false
    });
  };

  const openCommit = (commit: AbstractCommit) => {
    console.log('[RecentCommitsView] openCommit:', commit.getSha());
    props.openCommit({
      sha: commit.getSha(),
      preserveFocus: true
    });
  };

  return (
    <div
      class="github-RecentCommits"
      tabIndex="-1"
      ref={mergeRefs(
        (el: HTMLDivElement) => (refRoot = el),
        focusStop(RECENT_COMMIT)
      )}
    >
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
