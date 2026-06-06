import Octicon from '../atom/octicon';

interface GitHubBlankUninitializedProps {
  openBoundPublishDialog(event: Event): unknown;
  openGitTab(event: Event): unknown;
}

export default function GitHubBlankUninitialized(
  props: GitHubBlankUninitializedProps
) {
  return (
    <div class="github-Local-Uninit github-Blank">
      <main class="github-Blank-body">
        <div class="github-Blank-LargeIcon icon icon-mark-github" />
        <p class="github-Blank-context">
          This repository is not yet version controlled by git.
        </p>
        <p class="github-Blank-option">
          <button
            class="github-Blank-actionBtn btn icon icon-globe"
            onClick={props.openBoundPublishDialog}
          >
            Initialize and publish on GitHub...
          </button>
        </p>
        <p class="github-Blank-explanation">
          Create a new GitHub repository, then track the existing content within
          this directory as a git repository configured to push there.
        </p>
        <p class="github-Blank-footer github-Blank-explanation">
          To initialize this directory as a git repository without publishing it
          to GitHub, visit the
          <button class="github-Blank-tabLink" onClick={props.openGitTab}>
            <Octicon icon="git-commit" />
            Git tab.
          </button>
        </p>
      </main>
    </div>
  );
}
