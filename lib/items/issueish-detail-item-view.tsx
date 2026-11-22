import {
  CommandRegistry,
  Config,
  Emitter,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import { createSignal, mergeProps, onCleanup, onMount } from 'solid-js';

import { getEndpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import IssueishDetailContainer from '../containers/issueish-detail-container';

import IssueishDetailItem, {
  OpenFilesTabEvent,
  SubTab
} from './issueish-detail-item';

export interface IssueishDetailItemViewProps {
  // Package models
  workdirContextPool: WorkdirContextPool;
  loginModel: GithubLoginModel;
  initSelectedTab?: SubTab;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  keymaps: KeymapManager;
  tooltips: TooltipManager;
  workspace: Workspace;
}

type IssueishDetailItemViewState = {
  host: string;
  owner: string;
  repo: string;
  issueishNumber: number;
  initChangedFilePath: string;
  initChangedFilePosition: number;
  selectedTab: SubTab;
};

/** The view for an {@link IssueishDetailItem}. */
export default function IssueishDetailItemView(
  rawProps: IssueishDetailItemViewProps & { item: IssueishDetailItem }
) {
  const props = mergeProps({ initSelectedTab: SubTab.OVERVIEW }, rawProps);
  const item = props.item;

  const emitter = new Emitter();
  onCleanup(() => emitter.dispose());

  // The view can navigate to a different issueish (`switchToIssueish`), so
  // which one it shows is view state, seeded from the item.
  const [state, setState] = createSignal<IssueishDetailItemViewState>({
    host: item.host,
    owner: item.owner,
    repo: item.repo,
    issueishNumber: item.issueishNumber,
    initChangedFilePath: '',
    initChangedFilePosition: 0,
    selectedTab: props.initSelectedTab
  });

  const [currentRepository, setCurrentRepository] = createSignal(
    item.workingDirectory === ''
      ? Repository.absent()
      : props.workdirContextPool.add(item.workingDirectory).getRepository()
  );

  const switchToIssueish = async (
    owner: string,
    repo: string,
    number: number
  ) => {
    let { host } = state();

    let nextRepository: Repository | null | undefined;
    if (await currentRepository().hasGitHubRemote(host, owner, repo)) {
      nextRepository = currentRepository();
    } else {
      nextRepository = (
        await props.workdirContextPool.getMatchingContext(host, owner, repo)
      )?.getRepository();
    }

    if (!nextRepository) {
      throw new Error('Could not determine repository');
    }

    setState((prev) => ({ ...prev, owner, repo, issueishNumber: number }));
    setCurrentRepository(nextRepository);
  };

  onMount(() => {
    if (currentRepository().isAbsent()) {
      switchToIssueish(item.owner, item.repo, item.issueishNumber);
    }
  });

  const openFilesTab = ({
    changedFilePath,
    changedFilePosition
  }: OpenFilesTabEvent) => {
    setState((prev) => ({
      ...prev,
      selectedTab: SubTab.FILES,
      initChangedFilePath: changedFilePath,
      initChangedFilePosition: changedFilePosition
    }));
    emitter.emit('on-open-files-tab', { changedFilePath, changedFilePosition });
  };

  const onTabSelected = (index: SubTab) => {
    setState((prev) => ({
      ...prev,
      selectedTab: index,
      initChangedFilePath: '',
      initChangedFilePosition: 0
    }));
  };

  const onOpenFilesTab = (callback: (event: OpenFilesTabEvent) => unknown) => {
    return emitter.on('on-open-files-tab', callback);
  };

  // E.g., the Reviews pane asking to show a particular file's diff.
  const filesTabRequests = item.onDidRequestFilesTab(openFilesTab);
  onCleanup(() => filesTabRequests.dispose());

  return (
    <IssueishDetailContainer
      endpoint={getEndpoint(state().host)}
      owner={state().owner}
      repo={state().repo}
      issueishNumber={state().issueishNumber}
      initChangedFilePath={state().initChangedFilePath}
      initChangedFilePosition={state().initChangedFilePosition}
      selectedTab={state().selectedTab}
      onTabSelected={onTabSelected}
      onOpenFilesTab={onOpenFilesTab}
      repository={currentRepository()}
      workspace={props.workspace}
      loginModel={props.loginModel}
      onTitleChange={(title: string) => item.setTitle(title)}
      switchToIssueish={switchToIssueish}
      commands={props.commands}
      keymaps={props.keymaps}
      tooltips={props.tooltips}
      config={props.config}
      destroy={() => item.destroy()}
      itemType="IssueishDetailItem"
      refEditor={(editor: TextEditor) => item.didEmbedTextEditor(editor)}
    />
  );
}
