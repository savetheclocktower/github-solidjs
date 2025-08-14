// import { Emitter } from 'event-kit';

// import { WorkdirContextPoolPropType } from '../prop-types';
import CommitDetailContainer from '../containers/commit-detail-container';

// workdirContextPool: WorkdirContextPoolPropType.isRequired,
// workingDirectory: PropTypes.string.isRequired,
// sha: PropTypes.string.isRequired,
function CommitDetailItemView (props) {
  // TODO: Somehow, somewhere, an embedded TextEditor is created or assigned. I hate this.

  // let shouldFocus = true;

  // TODO: Destroy? Event emitter? I think this is all overkill.

  return (
    <CommitDetailContainer
      repository={repository}
      {...props}
    />
  )
}

const CommitDetailItem = {
  URI_PATTERN: 'atomx-github-solidjs://commit-detail?workdir={workingDirectory}&sha={sha}',
  buildURI (workingDirectory, sha) {
    return `atomx-github-solidjs://commit-detail?workdir=${encodeURIComponent(workingDirectory)}&sha=${encodeURIComponent(sha)}`;
  },
  View: CommitDetailItemView
};

export default CommitDetailItem;
