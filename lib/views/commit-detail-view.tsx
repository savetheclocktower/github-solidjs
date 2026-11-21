import moment from 'moment';
import * as Emoji from 'node-emoji';
import { For, splitProps } from 'solid-js';

import Commands, { Command } from '../atom/commands';

import { AbstractAuthor } from '../models/author';

import { CommitDetailControllerProps } from '../controllers/commit-detail-controller';
import MultiFilePatchController from '../controllers/multi-file-patch-controller';

import Console from '../utils/console';

type CommitDetailViewProps = CommitDetailControllerProps & {
  messageCollapsible: boolean;
  messageOpen: boolean;
  toggleMessage(): void;
};

const DEBUG = false;
const CONSOLE = new Console('[CommitDetailView]', { enabled: DEBUG });

export default function CommitDetailView(props: CommitDetailViewProps) {
  let refRoot: HTMLDivElement | undefined;

  let [multiFilePatchControllerProps] = splitProps(props, [
    'repository',
    'itemType',
    'refEditor',
    'commands',
    'config',
    'keymaps',
    'tooltips',
    'workspace'
  ]);

  const emojifiedCommitSubject = () => {
    return Emoji.emojify(props.commit.getMessageSubject());
  };

  const humanizedTime = () => {
    return moment(props.commit.getAuthorDate() * 1000).fromNow();
  };

  const coAuthorCount = () => props.commit.getCoAuthors().length;

  const authorInfo = () => {
    const commit = props.commit;
    switch (coAuthorCount()) {
      case 0:
        return commit.getAuthorName();
      case 1:
        return `${commit.getAuthorName()} and ${commit
          .getCoAuthors()[0]
          .getFullName()}`;
      default:
        return `${commit.getAuthorName()} and ${coAuthorCount()} others`;
    }
  };

  const dotComLink = () => {
    const remote = props.currentRemote;
    if (!remote) return;
    const sha = props.commit.getSha();
    if (remote.isGithubRepo() && props.isCommitPushed) {
      let repoUrl = `https://github.com/${remote.getOwner()}/${remote.getRepo()}`;
      return (
        <a
          href={`${repoUrl}/commit/${sha}`}
          title={`open commit ${sha} on GitHub.com`}
        >
          {sha}
        </a>
      );
    } else {
      return <span>{sha}</span>;
    }
  };

  const showMoreButton = () => {
    if (!props.messageCollapsible) return null;
    const buttonText = props.messageOpen ? 'Show Less' : 'Show More';
    return (
      <button
        class="github-CommitDetailView-moreButton"
        onClick={props.toggleMessage}
      >
        {buttonText}
      </button>
    );
  };

  const commitMessageBody = () => {
    const collapsed = props.messageCollapsible && !props.messageOpen;
    let body = collapsed
      ? props.commit.abbreviatedBody()
      : props.commit.getMessageBody();
    return <pre class="github-CommitDetailView-moreText">{body}</pre>;
  };

  return (
    <div class="github-CommitDetailView" ref={refRoot}>
      <Commands registry={props.commands} target={refRoot}>
        <Command
          command="github-solidjs:surface"
          callback={props.surfaceCommit}
        />
      </Commands>

      <div
        class="github-CommitDetailView-header native-key-bindings"
        tabIndex="-1"
      >
        <div class="github-CommitDetailView-commit">
          <h3 class="github-CommitDetailView-title">
            {emojifiedCommitSubject()}
          </h3>
          <div class="github-CommitDetailView-meta">
            <Authors
              author={props.commit.getAuthor()}
              coAuthors={props.commit.getCoAuthors()}
            />
            <span class="github-CommitDetailView-metaText">
              {authorInfo()} committed {humanizedTime()}
            </span>
            <div class="github-CommitDetailView-sha">{dotComLink()}</div>
          </div>
          {showMoreButton()}
          {commitMessageBody()}
        </div>
      </div>
      <MultiFilePatchController
        multiFilePatch={props.commit.getMultiFileDiff()}
        surface={props.surfaceCommit}
        {...multiFilePatchControllerProps}
      />
    </div>
  );
}

interface AuthorsProps {
  author: AbstractAuthor;
  coAuthors: AbstractAuthor[];
}

function Authors(props: AuthorsProps) {
  let allAuthors = () => [props.author, ...props.coAuthors];

  return (
    <span class="github-CommitDetailView-authors github-RecentCommit-authors">
      <For each={allAuthors()}>
        {(author) => (
          <img
            class="github-CommitDetailView-avatar github-RecentCommit-avatar"
            alt={`${author.getEmail()}’s avatar`}
            title={author.getEmail() ?? ''}
            src={author.getAvatarUrl()}
          />
        )}
      </For>
    </span>
  );
}
