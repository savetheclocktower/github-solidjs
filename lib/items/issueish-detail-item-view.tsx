import { Emitter, TextEditor } from 'atom';
import {
  createEffect,
  mergeProps,
  on,
  onCleanup,
  onMount,
  untrack
} from 'solid-js';
import { createStore } from 'solid-js/store';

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
}

type IssueishDetailItemViewState = {
  host: string;
  owner: string;
  repo: string;
  issueishNumber: number;
  initChangedFilePath: string;
  initChangedFilePosition: number;
  selectedTab: SubTab;
  repository: Repository;
};

/** The view for an {@link IssueishDetailItem}. */
export default function IssueishDetailItemView(
  rawProps: IssueishDetailItemViewProps & { item: IssueishDetailItem }
) {
  const props = mergeProps({ initSelectedTab: SubTab.OVERVIEW }, rawProps);
  // `item` never varies over the component lifecycle.
  const item = untrack(() => props.item);

  const emitter = new Emitter();
  onCleanup(() => emitter.dispose());

  // The view can navigate to a different issueish (`switchToIssueish`), so
  // which one it shows is view state, seeded from the item.
  const [state, setState] = createStore<IssueishDetailItemViewState>(
    untrack(() => ({
      host: item.host,
      owner: item.owner,
      repo: item.repo,
      issueishNumber: item.issueishNumber,
      initChangedFilePath: '',
      initChangedFilePosition: 0,
      // TODO: This isn't plumbed yet; revisit when serialization works.
      selectedTab: item.selectedTab ?? SubTab.OVERVIEW,
      repository:
        item.workingDirectory === ''
          ? Repository.absent()
          : props.workdirContextPool.add(item.workingDirectory).getRepository()
    }))
  );

  createEffect(
    on(
      () => state.selectedTab,
      (newTab) => item.setSelectedTab(newTab)
    )
  );

  let latestSwitchId = 0;
  const switchToIssueish = async (
    owner: string,
    repo: string,
    number: number
  ) => {
    // Destructuring breaks reactivity here, but that's fine — we want a
    // snapshot anyway.
    const { host, repository } = state;
    const switchId = ++latestSwitchId;

    let nextRepository: Repository | null | undefined;
    if (await repository.hasGitHubRemote(host, owner, repo)) {
      nextRepository = repository;
    } else {
      nextRepository =
        (
          await props.workdirContextPool.getMatchingContext(host, owner, repo)
        )?.getRepository() ?? Repository.absent();
    }

    // Check if a later switch superseded this one.
    if (switchId !== latestSwitchId) return;

    setState({
      owner,
      repo,
      issueishNumber: number,
      repository: nextRepository
    });
  };

  onMount(() => {
    if (state.repository.isAbsent()) {
      switchToIssueish(item.owner, item.repo, item.issueishNumber);
    }
  });

  const openFilesTab = ({
    changedFilePath,
    changedFilePosition
  }: OpenFilesTabEvent) => {
    setState({
      selectedTab: SubTab.FILES,
      initChangedFilePath: changedFilePath,
      initChangedFilePosition: changedFilePosition
    });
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
      endpoint={getEndpoint(state.host)}
      owner={state.owner}
      repo={state.repo}
      issueishNumber={state.issueishNumber}
      initChangedFilePath={state.initChangedFilePath}
      initChangedFilePosition={state.initChangedFilePosition}
      selectedTab={state.selectedTab}
      onTabSelected={onTabSelected}
      onOpenFilesTab={onOpenFilesTab}
      repository={state.repository}
      loginModel={props.loginModel}
      onTitleChange={(title: string) => item.setTitle(title)}
      switchToIssueish={switchToIssueish}
      destroy={() => item.destroy()}
      itemType="IssueishDetailItem"
      refEditor={(editor: TextEditor) => item.didEmbedTextEditor(editor)}
    />
  );
}
