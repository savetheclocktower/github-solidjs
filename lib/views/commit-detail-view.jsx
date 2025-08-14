import { For } from 'solid-js';
import * as Emoji from 'node-emoji';
import moment from 'moment';
import Commands, { Command } from '../atom/commands';

export default function CommitDetailView (props) {
  let refRoot;

  const emojifiedCommitSubject = () => {
    return Emoji.emojify(props.commit().getMessageSubject());
  };

  const humanizedTime = () => {
    return moment(props.commit().getAuthorDate() * 1000).fromNow();
  };

  const authorInfo = () => {
    const commit = props.commit();
    switch (props.coAuthorCount()) {
      case 0:
        return commit.getAuthorName();
      case 1:
        return `${commit.getAuthorName()} and ${commit.getCoAuthors()[0].getFullName()}`;
      default:
        return `${commit.getAuthorName()} and ${props.coAuthorCount()} others`;
    }
  };

  const dotComLink = () => {
    const remote = props.currentRemote();
    const sha = props.commit().getSha();
    if (remote.isGithubRepo() && props.isCommitPushed()) {
      let repoUrl = `https://github.com/${remote.getOwner()}/${remote.getRepo()}`;
      return <a href={`${repoUrl}/commit/${sha}`} title={`open commit ${sha} on GitHub.com`}>{sha}</a>
    } else {
      return <span>{sha}</span>
    }
  };

  const showMoreButton = () => {
    if (!props.messageCollapsible()) return null;
    const buttonText = props.messageOpen() ? 'Show Less' : 'Show More';
    return (
      <button class="github-CommitDetailView-moreButton" onClick={props.toggleMessage}>
        {buttonText}
      </button>
    );
  };

  const commitMessageBody = () => {
    const collapsed = props.messageCollapsible() && !props.messageOpen();
    let body = collapsed ? props.commit().abbreviatedBody() : props.commit().getMessageBody();
    return (
      <pre class="github-CommitDetailView-moreText">{body}</pre>
    );
  };

  return (
    <div class="github-CommitDetailView" ref={refRoot.setter}>
      <CommandsView registry={props.commands} target={this.refRoot} callback={props.surfaceCommit} />

      <div class="github-CommitDetailView-header native-key-bindings" tabIndex="-1">
        <div class="github-CommitDetailView-commit">
          <h3 class="github-CommitDetailView-title">
            {emojifiedCommitSubject()}
          </h3>
          <div class="github-CommitDetailView-meta">
            <Authors
              authors={props.commit.getCoAuthors()}
              author={props.commit.getAuthor()}
            />
            <span class="github-CommitDetailView-metaText">
              {authorInfo()} committed {humanizedTime()}
            </span>
            <div class="github-CommitDetailView-sha">
              {dotComLink()}
            </div>
          </div>
          {showMoreButton()}
          {commitMessageBody()}
        </div>
      </div>
    </div>
  );
}

function CommandsView (props) {
  return (
    <Commands registry={props.registry} target={props.target}>
      <Command command="github-solidjs:surface" callback={props.callback} />
    </Commands>
  );
}

function Authors (props) {
  return (
    <span class="github-CommitDetailView-authors github-RecentCommit-authors">
      <For each={props.authors()}>
        {(author) => (
          <img
            class="github-CommitDetailView-avatar github-RecentCommit-avatar"
            alt={`${author.getEmail()}’s avatar`}
            title={author.getEmail()}
            src={author.getAvatarUrl()}
          />
        )}
      </For>
    </span>
  );
}
