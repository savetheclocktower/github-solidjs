interface GitHubBlankNoLocalProps {
  openCreateDialog(event: Event): unknown;
  openCloneDialog(event: Event): unknown;
}

export default function GitHubBlankNoLocal(props: GitHubBlankNoLocalProps) {
  return (
    <div class="github-NoLocal github-Blank">
      <div class="github-Blank-LargeIcon icon icon-mark-github" />
      <h1 class="github-Blank-banner">Welcome</h1>
      <p class="github-Blank-context">
        How would you like to get started today?
      </p>
      <p class="github-Blank-option">
        <button
          class="github-Blank-actionBtn btn icon icon-repo-create"
          onClick={props.openCreateDialog}
        >
          Create a new GitHub repository...
        </button>
      </p>
      <p class="github-Blank-option">
        <button
          class="github-Blank-actionBtn btn icon icon-repo-clone"
          onClick={props.openCloneDialog}
        >
          Clone an existing GitHub repository...
        </button>
      </p>
    </div>
  );
}
