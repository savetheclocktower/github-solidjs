import {
  CommandRegistry,
  Config,
  Emitter,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import {
  createEffect,
  createSignal,
  mergeProps,
  onMount,
  useContext
} from 'solid-js';

import { PaneItemContext } from '../atom/pane-item';

import { getEndpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';

import IssueishDetailContainer from '../containers/issueish-detail-container';

import Console from '../utils/console';

const DEBUG = true;
const CONSOLE = new Console('[IssueishDetailItem]', { enabled: DEBUG });

export type OpenFilesTabEvent = {
  changedFilePath: string;
  changedFilePosition: number;
};

export enum SubTab {
  OVERVIEW = 0,
  BUILD_STATUS = 1,
  COMMITS = 2,
  FILES = 3
}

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

  // Action methods
  // TODO
}

interface IssueishDetailItemViewParams {
  host: string;
  owner: string;
  repo: string;
  issueishNumber: string;
  workingDirectory: string;
}

type IssueishDetailItemViewState = Omit<
  IssueishDetailItemViewParams,
  'issueishNumber'
> & {
  issueishNumber: number;
  initChangedFilePath: string;
  initChangedFilePosition: number;
  selectedTab: SubTab;
};

function IssueishDetailItemView(rawProps: IssueishDetailItemViewProps) {
  const props = mergeProps(
    {
      initSelectedTab: SubTab.OVERVIEW
    },
    rawProps
  );
  CONSOLE.log('Props:', { ...props });
  const paneItemContextValue = useContext(PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error(
      'Must instantiate IssueishDetailItemView within a PaneItem'
    );
  }
  const { params, openItem } = paneItemContextValue;
  let item = openItem.getPaneItem();

  let title = `${params.owner}/${params.repo}#${params.issueishNumber}`;
  item?.setTitle(title);
  let hasTerminatedPendingState = false;

  const emitter = new Emitter();

  if (item) {
    Object.assign(item, {
      observeEmbeddedTextEditor(cb: (editor: TextEditor) => unknown) {
        setEditorCallbacks((prev) => prev.concat([cb]));
      },

      hasTerminatedPendingState: false,

      onDidTerminatePendingState(callback: () => unknown) {
        return emitter.on('did-terminate-pending-state', callback);
      },

      terminatePendingState() {
        if (!hasTerminatedPendingState) {
          hasTerminatedPendingState = true;
          emitter.emit('did-terminate-pending-state');
        }
      },
      getWorkingDirectory() {
        return params.workingDirectory;
      }
    });
  }

  // TEMP
  let coercedParams = params as unknown as IssueishDetailItemViewParams;
  let normalizedParams = {
    ...coercedParams,
    issueishNumber: Number(coercedParams.issueishNumber)
  } as IssueishDetailItemViewState;

  let [refEditor, setRefEditor] = createSignal<TextEditor | undefined>();
  let [editorCallbacks, setEditorCallbacks] = createSignal<
    Array<(editor: TextEditor) => unknown>
  >([]);
  const [state, setState] = createSignal<IssueishDetailItemViewState>({
    ...normalizedParams,
    initChangedFilePath: '',
    initChangedFilePosition: 0,
    selectedTab: props.initSelectedTab
  });
  const [currentRepository, setCurrentRepository] = createSignal(
    (() => {
      if (params.workingDirectory === '') {
        return Repository.absent();
      }
      return props.workdirContextPool
        .add(params.workingDirectory)
        .getRepository();
    })()
  );

  const switchToIssueish = async (
    owner: string,
    repo: string,
    number: number
  ) => {
    const pool = props.workdirContextPool;
    let stateValue = state();
    const prev = {
      owner: stateValue.owner,
      repo: stateValue.repo,
      issueishNumber: stateValue.issueishNumber
    };

    let nextRepository: Repository | null | undefined;
    if (
      await currentRepository().hasGitHubRemote(stateValue.host, owner, repo)
    ) {
      nextRepository = currentRepository();
    } else {
      nextRepository = (
        await pool.getMatchingContext(stateValue.host, owner, repo)
      )?.getRepository();
    }

    if (!nextRepository) {
      throw new Error('Could not determine repository');
    }

    setState((prevState) => ({
      ...prevState,
      owner,
      repo,
      issueishNumber: number
    }));

    setCurrentRepository(nextRepository);
  };

  createEffect(() => {
    let textEditor = refEditor();
    // @ts-ignore
    if (!textEditor?.isAlive()) return;
    for (let cb of editorCallbacks()) {
      cb(textEditor);
    }
  });

  onMount(() => {
    if (currentRepository().isAbsent()) {
      switchToIssueish(
        params.owner,
        params.repo,
        Number(params.issueishNumber)
      );
    }
  });

  const openFilesTab = ({
    changedFilePath,
    changedFilePosition
  }: {
    changedFilePath: string;
    changedFilePosition: number;
  }) => {
    setState((prevState) => ({
      ...prevState,
      selectedTab: SubTab.FILES,
      initChangedFilePath: changedFilePath,
      initChangedFilePosition: changedFilePosition
    }));
    emitter.emit('on-open-files-tab', {
      changedFilePath,
      changedFilePosition
    });
  };

  const onTabSelected = (index: SubTab) => {
    setState((prevState) => ({
      ...prevState,
      selectedTab: index,
      initChangedFilePath: '',
      initChangedFilePosition: 0
    }));
  };

  const onOpenFilesTab = (callback: (event: OpenFilesTabEvent) => unknown) => {
    return emitter.on('on-open-files-tab', callback);
  };

  const handleTitleChanged = (newTitle: string) => {
    return item?.setTitle(newTitle);
  };

  const destroy = () => openItem.destroy();
  const itemType = 'IssueishDetailItem';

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
      onTitleChange={handleTitleChanged}
      switchToIssueish={switchToIssueish}
      commands={props.commands}
      keymaps={props.keymaps}
      tooltips={props.tooltips}
      config={props.config}
      destroy={destroy}
      itemType={itemType}
      refEditor={setRefEditor}
    />
  );
}

export default class IssueishDetailItem {
  static URI_PATTERN =
    'atomx-github-solidjs://issueish/{host}/{owner}/{repo}/{issueishNumber}?workdir={workingDirectory}';

  static buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  }: {
    host: string;
    owner: string;
    repo: string;
    number: number;
    workdir?: string;
  }) {
    const encodeOptionalParam = (param: string | null | undefined) =>
      param ? encodeURIComponent(param) : '';

    return (
      'atomx-github-solidjs://issueish/' +
      encodeURIComponent(host) +
      '/' +
      encodeURIComponent(owner) +
      '/' +
      encodeURIComponent(repo) +
      '/' +
      encodeURIComponent(number) +
      '?workdir=' +
      encodeOptionalParam(workdir)
    );
  }

  static View = IssueishDetailItemView;
}
