interface GitHubBlankNoRemoteProps {
  openBoundPublishDialog(event: MouseEvent): unknown;
}

/** The GitHub tab's view for a git repository with no GitHub remote. */
export default function GitHubBlankNoRemote(props: GitHubBlankNoRemoteProps) {
  return (
    <div class="github-Local-NoRemotes github-Blank">
      <div class="github-Blank-LargeIcon icon icon-mark-github" />
      <p class="github-Blank-context">
        This repository has no remotes on GitHub.
      </p>
      <p class="github-Blank-option github-Blank-option--explained">
        <button
          class="github-Blank-actionBtn btn icon icon-globe"
          onClick={(event) => props.openBoundPublishDialog(event)}
        >
          Publish on GitHub...
        </button>
      </p>
      <p class="github-Blank-explanation">
        Create a new GitHub repository and configure this git repository to push
        there.
      </p>
    </div>
  );
}
