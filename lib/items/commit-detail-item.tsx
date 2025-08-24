// import { Emitter } from 'event-kit';
// import { WorkdirContextPoolPropType } from '../prop-types';
import {
  CommandRegistry,
  Config,
  KeymapManager,
  TooltipManager,
  Workspace
} from 'atom';
import { useContext } from 'solid-js';

import { PaneItemContext, useOverridePaneItem } from '../atom/pane-item';

import WorkdirContextPool from '../models/workdir-context-pool';

import CommitDetailContainer from '../containers/commit-detail-container';

// workdirContextPool: WorkdirContextPoolPropType.isRequired,
// workingDirectory: PropTypes.string.isRequired,
// sha: PropTypes.string.isRequired,

export interface CommitDetailItemViewParams {
  workingDirectory: string;
  sha: string;
}

export interface CommitDetailItemViewProps {
  workdirContextPool: WorkdirContextPool;

  // Atom environment
  config: Config;
  commands: CommandRegistry;
  keymaps: KeymapManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  surfaceCommit(): unknown;
}

function CommitDetailItemView(props: CommitDetailItemViewProps) {
  // TODO: Somehow, somewhere, an embedded TextEditor is created or assigned. I
  // hate this.
  const paneItemContextValue = useContext(PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must descend from PaneItem');
  }
  const { params } = paneItemContextValue;

  const workingDirectory = () => params.workingDirectory;
  const sha = () => params.sha;

  const repository = () => {
    return props.workdirContextPool
      .getContext(params.workingDirectory)
      .getRepository();
  };

  useOverridePaneItem({
    ...CommitDetailItem.OVERRIDES,

    getWorkingDirectory() {
      return workingDirectory();
    }

    // TODO
    // serialize () {
    //   return {
    //     deserializer: 'github-solidjs:CommitPreviewItemView',
    //     uri: this.getURI()
    //   };
    // }
  });
  // let shouldFocus = true;

  // TODO: Destroy? Event emitter? I think this is all overkill.

  return (
    <CommitDetailContainer
      {...props}
      itemType="CommitDetailItem"
      repository={repository()}
      workingDirectory={workingDirectory()}
      sha={sha()}
    />
  );
}

const CommitDetailItem = {
  URI_PATTERN:
    'atomx-github-solidjs://commit-detail?workdir={workingDirectory}&sha={sha}',
  buildURI(workingDirectory: string, sha: string) {
    return `atomx-github-solidjs://commit-detail?workdir=${encodeURIComponent(
      workingDirectory
    )}&sha=${encodeURIComponent(sha)}`;
  },
  OVERRIDES: {
    getTitle() {
      return '';
    }
  },
  View: CommitDetailItemView
};

export default CommitDetailItem;
