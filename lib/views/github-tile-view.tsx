import Octicon from '../atom/octicon';

/** The status bar button that toggles the GitHub tab. */
export default function GithubTileView(props: { didClick(): unknown }) {
  return (
    <button
      class="github-StatusBarTile inline-block"
      onClick={() => props.didClick()}
    >
      <Octicon icon="mark-github" />
      GitHub
    </button>
  );
}
