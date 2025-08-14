import { For, Match, Show, Switch, createEffect } from 'solid-js';

import moment from 'moment';
import cx from 'classnames';
import * as Emoji from 'node-emoji';
const { emojify } = Emoji;

import Commands, { Command } from '../atom/commands';

import TimeAgo from './time-ago';

// commands: PropTypes.object.isRequired,
// clipboard: PropTypes.object.isRequired,
// commit: PropTypes.object.isRequired,
// undoLastCommit: PropTypes.func.isRequired,
// isMostRecent: PropTypes.bool.isRequired,
// openCommit: PropTypes.func.isRequired,
// isSelected: PropTypes.bool.isRequired,
function RecentCommitView(props) {
  let refRoot;
  createEffect((wasSelected) => {
    if (props.isSelected && !wasSelected) {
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
    const { commit, clipboard } = this.props;
    clipboard.write(commit.sha);
  };

  const copyCommitSubject = event => {
    event.stopPropagation();
    const { commit, clipboard } = this.props;
    clipboard.write(commit.messageSubject);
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
        time={authorMoment()}
        title={authorMoment().format('MMM Do, YYYY')}
      />
    </li>
  );
}


// // Model state
// commits: PropTypes.arrayOf(PropTypes.object).isRequired,
// isLoading: PropTypes.bool.isRequired,
// selectedCommitSha: PropTypes.string.isRequired,
//
// // Atom environment
// clipboard: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
//
// // Action methods
// undoLastCommit: PropTypes.func.isRequired,
// openCommit: PropTypes.func.isRequired,
// selectNextCommit: PropTypes.func.isRequired,
// selectPreviousCommit: PropTypes.func.isRequired,
export default function RecentCommitsView(props) {
  let refRoot;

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
                  key={commit.getSha()}
                  commands={props.commands}
                  clipboard={props.clipboard}
                  isMostRecent={i() === 0}
                  commit={commit}
                  undoLastCommit={props.undoLastCommit}
                  openCommit={() => props.openCommit({ sha: commit.getSha(), preserveFocus: true })}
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
