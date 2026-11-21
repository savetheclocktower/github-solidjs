'use strict';

var web = require('./web.js');
var packageConfig = require('./package-config.js');
var atom = require('atom');
var index$1 = require('./index.js');
var index = require('./index4.js');
var path = require('path');
var solid = require('./solid.js');
var lib_atom_commands = require('./lib/atom/commands.js');
var eventKit = require('./event-kit.js');
var lib_atom_statusBar = require('./lib/atom/status-bar.js');
var lib_models_conflicts_conflict = require('./lib/models/conflicts/conflict.js');
var lib_models_endpoint = require('./lib/models/endpoint.js');
var lib_containers_commentDecorationsContainer = require('./lib/containers/comment-decorations-container.js');
var lib_compositeGitStrategy = require('./git-shell-out-strategy.js');
var lib_helpers = require('./helpers.js');
var lib_items_changedFileItem = require('./lib/items/changed-file-item.js');
var lib_containers_changedFileContainer = require('./lib/containers/changed-file-container.js');
var lib_items_commitDetailItem = require('./lib/items/commit-detail-item.js');
var lib_containers_commitDetailContainer = require('./lib/containers/commit-detail-container.js');
var lib_items_commitPreviewItem = require('./lib/items/commit-preview-item.js');
var lib_containers_commitPreviewContainer = require('./lib/containers/commit-preview-container.js');
var lib_items_gitTabItem = require('./lib/items/git-tab-item.js');
var lib_containers_gitTabContainer = require('./lib/containers/git-tab-container.js');
var lib_focusableGroup = require('./lib/focusable-group.js');
var lib_views_stagingView = require('./staging-view.js');
var lib_items_githubTabItem = require('./lib/items/github-tab-item.js');
var lib_containers_githubTabContainer = require('./lib/containers/github-tab-container.js');
var basePaneItem = require('./base-pane-item.js');
var lib_items_issueishDetailItem = require('./lib/items/issueish-detail-item.js');
var lib_models_repository = require('./lib/models/repository.js');
var lib_containers_issueishDetailContainer = require('./lib/containers/issueish-detail-container.js');
var lib_items_reviewsItem = require('./lib/items/reviews-item.js');
var lib_containers_reviewsContainer = require('./lib/containers/reviews-container.js');
var lib_utils_console = require('./console.js');
var lib_views_createDialog = require('./lib/views/create-dialog.js');
var lib_views_gitTimingsView = require('./lib/views/git-timings-view.js');
var lib_views_observeModel = require('./lib/views/observe-model.js');
var lib_views_openCommitDialog = require('./lib/views/open-commit-dialog.js');
var lib_views_openIssueishDialog = require('./lib/views/open-issueish-dialog.js');
var lib_controllers_dialogsController = require('./lib/controllers/dialogs-controller.js');
var lib_controllers_repositoryConflictController = require('./lib/controllers/repository-conflict-controller.js');
var lib_controllers_statusBarTileController = require('./lib/controllers/status-bar-tile-controller.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

/**
 * Renders views for every pane item of a given class, for as long as this
 * component is mounted.
 *
 * Items come from three places:
 *
 * - an opener that this component registers for URIs the class matches;
 * - items that already exist when this component mounts (e.g., ones that
 *   were deserialized at startup, before the package activated);
 * - items added to the workspace later by other means (e.g., copies made
 *   when a pane is split).
 */
function PaneItemHost(props) {
  const subscriptions = new eventKit.eventKitExports.CompositeDisposable();
  const [items, setItems] = solid.createSignal([]);
  // Given an item that may be owned by us, determines if it's an instance of
  // our type… and, if so, adds it to our managed collection of instances.
  const adopt = item => {
    if (!(item instanceof props.type) || item.isDestroyed()) return;
    setItems(prev => prev.includes(item) ? prev : [...prev, item]);
  };
  for (let item of props.workspace.getPaneItems()) adopt(item);
  subscriptions.add(props.workspace.addOpener(uri => {
    if (!props.type.matches(uri)) return undefined;
    let item = new props.type(uri);
    // Renders synchronously, so the view exists before Pulsar attaches the
    // item.
    adopt(item);
    return item;
  }), props.workspace.onDidAddPaneItem(({
    item
  }) => adopt(item)), props.workspace.onDidDestroyPaneItem(({
    item
  }) => {
    setItems(prev => prev.filter(each => each !== item));
  }));
  solid.onCleanup(() => subscriptions.dispose());
  return solid.createComponent(solid.For, {
    get each() {
      return items();
    },
    children: item => solid.createComponent(web.Portal, {
      get mount() {
        return item.getElement();
      },
      get children() {
        return props.children(item);
      }
    })
  });
}

/** The view for a {@link ChangedFileItem}. */
function ChangedFileItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  const repository = () => props.workdirContextPool.getContext(local.item.workingDirectory).getRepository();
  return solid.createComponent(lib_containers_changedFileContainer, solid.mergeProps(rest, {
    itemType: "ChangedFileItem",
    get repository() {
      return repository();
    },
    get relPath() {
      return local.item.relPath;
    },
    get workingDirectory() {
      return local.item.workingDirectory;
    },
    get stagingStatus() {
      return local.item.stagingStatus;
    },
    destroy: () => local.item.destroy(),
    refEditor: editor => local.item.didEmbedTextEditor(editor),
    onDidLoadPatch: patch => local.item.didLoadPatch(patch)
  }));
}

/** The view for a {@link CommitDetailItem}. */
function CommitDetailItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  const repository = () => props.workdirContextPool.getContext(local.item.workingDirectory).getRepository();
  return solid.createComponent(lib_containers_commitDetailContainer, solid.mergeProps(rest, {
    itemType: "CommitDetailItem",
    get repository() {
      return repository();
    },
    get workingDirectory() {
      return local.item.workingDirectory;
    },
    get sha() {
      return local.item.sha;
    },
    refEditor: editor => local.item.didEmbedTextEditor(editor)
  }));
}

/** The view for a {@link CommitPreviewItem}. */
function CommitPreviewItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  const repository = () => props.workdirContextPool.getContext(local.item.workingDirectory).getRepository();
  return solid.createComponent(lib_containers_commitPreviewContainer, solid.mergeProps(rest, {
    itemType: "CommitPreviewItem",
    get repository() {
      return repository();
    },
    get workingDirectory() {
      return local.item.workingDirectory;
    },
    destroy: () => local.item.destroy(),
    refEditor: editor => local.item.didEmbedTextEditor(editor)
  }));
}

/** The view for a {@link GitTabItem}. */
function GitTabItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  solid.createEffect(() => local.item.setWorkingDirectory(props.repository.getWorkingDirectoryPath()));
  return solid.createComponent(lib_views_stagingView.GitTabItemContext.Provider, {
    get value() {
      return local.item;
    },
    get children() {
      return solid.createComponent(lib_focusableGroup.FocusableGroupContext.Provider, {
        get value() {
          return local.item.focusGroup;
        },
        get children() {
          return solid.createComponent(lib_containers_gitTabContainer, rest);
        }
      });
    }
  });
}

/** The view for a {@link GithubTabItem}. */
function GithubTabItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  solid.createEffect(() => local.item.setWorkingDirectory(props.repository.getWorkingDirectoryPath()));
  return solid.createComponent(lib_containers_githubTabContainer, rest);
}

/**
 * A diagnostic view of how long git operations take. Its view is
 * `GitTimingsView.View`; the timing data lives in `GitTimingsView`.
 */
class GitTimingsItem extends basePaneItem.BasePaneItem {
  static buildURI() {
    return GitTimingsItem.URI;
  }
  static matches(uri) {
    return uri === GitTimingsItem.URI;
  }
  constructor(uri = GitTimingsItem.URI) {
    super(uri);
  }
  getTitle() {
    return 'GitHub Package Timings View';
  }
  copy() {
    return new GitTimingsItem(this.uri);
  }
}
GitTimingsItem.URI = 'atomx-github-solidjs://debug/timings';

/** The view for an {@link IssueishDetailItem}. */
function IssueishDetailItemView(rawProps) {
  const props = solid.mergeProps({
    initSelectedTab: lib_items_issueishDetailItem.SubTab.OVERVIEW
  }, rawProps);
  const item = props.item;
  const emitter = new atom.Emitter();
  solid.onCleanup(() => emitter.dispose());
  // The view can navigate to a different issueish (`switchToIssueish`), so
  // which one it shows is view state, seeded from the item.
  const [state, setState] = solid.createSignal({
    host: item.host,
    owner: item.owner,
    repo: item.repo,
    issueishNumber: item.issueishNumber,
    initChangedFilePath: '',
    initChangedFilePosition: 0,
    selectedTab: props.initSelectedTab
  });
  const [currentRepository, setCurrentRepository] = solid.createSignal(item.workingDirectory === '' ? lib_models_repository.absent() : props.workdirContextPool.add(item.workingDirectory).getRepository());
  const switchToIssueish = async (owner, repo, number) => {
    let {
      host
    } = state();
    let nextRepository;
    if (await currentRepository().hasGitHubRemote(host, owner, repo)) {
      nextRepository = currentRepository();
    } else {
      nextRepository = (await props.workdirContextPool.getMatchingContext(host, owner, repo))?.getRepository();
    }
    if (!nextRepository) {
      throw new Error('Could not determine repository');
    }
    setState(prev => ({
      ...prev,
      owner,
      repo,
      issueishNumber: number
    }));
    setCurrentRepository(nextRepository);
  };
  solid.onMount(() => {
    if (currentRepository().isAbsent()) {
      switchToIssueish(item.owner, item.repo, item.issueishNumber);
    }
  });
  const openFilesTab = ({
    changedFilePath,
    changedFilePosition
  }) => {
    setState(prev => ({
      ...prev,
      selectedTab: lib_items_issueishDetailItem.SubTab.FILES,
      initChangedFilePath: changedFilePath,
      initChangedFilePosition: changedFilePosition
    }));
    emitter.emit('on-open-files-tab', {
      changedFilePath,
      changedFilePosition
    });
  };
  const onTabSelected = index => {
    setState(prev => ({
      ...prev,
      selectedTab: index,
      initChangedFilePath: '',
      initChangedFilePosition: 0
    }));
  };
  const onOpenFilesTab = callback => {
    return emitter.on('on-open-files-tab', callback);
  };
  // E.g., the Reviews pane asking to show a particular file's diff.
  const filesTabRequests = item.onDidRequestFilesTab(openFilesTab);
  solid.onCleanup(() => filesTabRequests.dispose());
  return solid.createComponent(lib_containers_issueishDetailContainer.default, {
    get endpoint() {
      return lib_models_endpoint.getEndpoint(state().host);
    },
    get owner() {
      return state().owner;
    },
    get repo() {
      return state().repo;
    },
    get issueishNumber() {
      return state().issueishNumber;
    },
    get initChangedFilePath() {
      return state().initChangedFilePath;
    },
    get initChangedFilePosition() {
      return state().initChangedFilePosition;
    },
    get selectedTab() {
      return state().selectedTab;
    },
    onTabSelected: onTabSelected,
    onOpenFilesTab: onOpenFilesTab,
    get repository() {
      return currentRepository();
    },
    get workspace() {
      return props.workspace;
    },
    get loginModel() {
      return props.loginModel;
    },
    onTitleChange: title => item.setTitle(title),
    switchToIssueish: switchToIssueish,
    get commands() {
      return props.commands;
    },
    get keymaps() {
      return props.keymaps;
    },
    get tooltips() {
      return props.tooltips;
    },
    get config() {
      return props.config;
    },
    destroy: () => item.destroy(),
    itemType: "IssueishDetailItem",
    refEditor: editor => item.didEmbedTextEditor(editor)
  });
}

/** The view for a {@link ReviewsItem}. */
function ReviewsItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  const repository = () => local.item.workdir.length === 0 ? lib_models_repository.absent() : props.workdirContextPool.add(local.item.workdir).getRepository();
  return solid.createComponent(lib_containers_reviewsContainer, solid.mergeProps(rest, {
    get endpoint() {
      return lib_models_endpoint.getEndpoint(local.item.host);
    },
    get repository() {
      return repository();
    },
    get initThreadID() {
      return local.item.getInitialThreadId() ?? undefined;
    },
    get owner() {
      return local.item.owner;
    },
    get repo() {
      return local.item.repo;
    },
    get number() {
      return local.item.number;
    },
    get workdir() {
      return local.item.workdir;
    }
  }));
}

var _tmpl$ = /*#__PURE__*/web.template(`<span>`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[RootController]', {
  enabled: DEBUG
});
function RootController(props) {
  let tag = Math.random();
  // const [dialogRequest, setDialogRequest] = createSignal<AbstractDialogRequest>(DialogRequests.null);
  let currentDialogRequest = lib_controllers_dialogsController.DialogRequests.null;
  const gitTabTracker = new TabTracker('git', {
    uri: lib_items_gitTabItem.buildURI(),
    getWorkspace: () => props.workspace
  });
  const githubTabTracker = new TabTracker('github', {
    uri: lib_items_githubTabItem.buildURI(),
    getWorkspace: () => props.workspace
  });
  const subscriptions = new atom.CompositeDisposable(props.repository.onPullError(gitTabTracker.ensureVisible));
  solid.onCleanup(() => subscriptions.dispose());
  solid.createEffect(solid.on(() => props.repository, repo => {
    CONSOLE.log('Repo __actually changed__ to', repo);
  }));
  const fetchData = async repository => {
    return await index.pProps({
      isPublishable: repository.isPublishable,
      remotes: repository.getRemotes()
    });
  };
  const closeDialog = () => currentDialogRequest = lib_controllers_dialogsController.DialogRequests.null;
  const openInitializeDialog = async (dirPath = undefined) => {
    if (!dirPath) {
      // A project can have multiple roots. Start by favoring the root that
      // contains the path of the buffer in current editor.
      const activeEditor = props.workspace.getActiveTextEditor();
      if (activeEditor && activeEditor.getPath()) {
        const [projectPath] = props.project.relativizePath(activeEditor.getPath());
        if (projectPath) dirPath = projectPath;
      }
    }
    if (!dirPath) {
      // If that fails, loop through the project directories and choose the
      // first one that doesn't have a git repo.
      const directories = props.project.getDirectories();
      const withRepositories = await Promise.all(directories.map(async d => [d, await props.project.repositoryForDirectory(d)]));
      const firstUninitialized = withRepositories.find(([_, r]) => !r);
      if (firstUninitialized && firstUninitialized[0]) {
        dirPath = firstUninitialized[0].getPath();
      }
    }
    if (!dirPath) {
      // If that fails, look up the default project home directory from
      // configuration.
      dirPath = props.config.get('core.projectHome') ?? '';
    }
    let dialogRequest = lib_controllers_dialogsController.DialogRequests.init({
      dirPath: dirPath
    });
    dialogRequest.onProgressingAccept(async chosenPath => {
      await props.initialize(chosenPath);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openCloneDialog = (opts = {}) => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.clone(opts);
    dialogRequest.onProgressingAccept(async (url, chosenPath) => {
      await props.clone(url, chosenPath);
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  // TODO: This needs to be exposed to outside code. Figure out how.
  const openCredentialsDialog = query => {
    return new Promise((resolve, reject) => {
      const dialogRequest = lib_controllers_dialogsController.DialogRequests.credential(query);
      dialogRequest.onProgressingAccept(result => {
        resolve(result);
        closeDialog();
      });
      dialogRequest.onCancel(() => {
        reject();
        closeDialog();
      });
      currentDialogRequest = dialogRequest;
    });
  };
  props.refOpenCredentialsDialog = openCredentialsDialog;
  const openIssueishDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.issueish();
    dialogRequest.onProgressingAccept(async url => {
      let workdir = props.repository.getWorkingDirectoryPath() ?? '';
      await lib_views_openIssueishDialog.openIssueishItem(url, {
        workspace: props.workspace,
        workdir
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openCommitDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.commit();
    dialogRequest.onProgressingAccept(async ref => {
      await lib_views_openCommitDialog.openCommitDetailItem(ref, {
        workspace: props.workspace,
        repository: props.repository
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openCreateDialog = () => {
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.create();
    dialogRequest.onProgressingAccept(async result => {
      lib_models_endpoint.getEndpoint('github.com');
      await lib_views_createDialog.createRepository(result, {
        clone: props.clone
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const openPublishDialog = repository => {
    let workdir = repository.getWorkingDirectoryPath();
    if (!workdir) return;
    const dialogRequest = lib_controllers_dialogsController.DialogRequests.publish({
      localDir: workdir
    });
    dialogRequest.onProgressingAccept(async result => {
      lib_models_endpoint.getEndpoint('github.com');
      // const relayEnvironment =
      //   RelayNetworkLayerManager.getEnvironmentForHost(dotcom);
      await lib_views_createDialog.publishRepository(result, {
        repository
      });
      closeDialog();
    });
    dialogRequest.onCancel(closeDialog);
    currentDialogRequest = dialogRequest;
  };
  const toggleCommitPreviewItem = () => {
    let workdir = props.repository.getWorkingDirectoryPath();
    return props.workspace.toggle(lib_items_commitPreviewItem.buildURI(workdir ?? ''));
  };
  const showWaterfallDiagnostics = () => {
    // props.workspace.open(GitTimings.buildURI());
  };
  const showCacheDiagnostics = () => {
    // props.workspace.open(GitCache.buildURI());
  };
  const surfaceFromFileAtPath = (filePath, stagingStatus) => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.focusAndSelectStagingItem(filePath, stagingStatus);
  };
  const surfaceToCommitPreviewButton = () => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.focusAndSelectCommitPreviewButton();
  };
  const surfaceToRecentCommit = () => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.focusAndSelectRecentCommit();
  };
  const destroyFilePatchPaneItems = () => {
    lib_helpers.destroyFilePatchPaneItems({
      onlyStaged: false
    }, props.workspace);
  };
  const destroyEmptyFilePatchPaneItems = () => {
    lib_helpers.destroyEmptyFilePatchPaneItems(props.workspace);
  };
  const quietlySelectItem = (filePath, stagingStatus) => {
    const gitTab = gitTabTracker.getComponent();
    return gitTab?.quietlySelectItem(filePath, stagingStatus);
  };
  // const initializeRepo = (event: Event) => {
  //   event?.preventDefault();
  //   let workdir = props.repository.isAbsent()
  //     ? null
  //     : props.repository.getWorkingDirectoryPath();
  //   // TODO: Initialize dialog!
  //   // @ts-ignore
  //   return props.openInitializeDialog(workdir);
  // };
  const viewChangesForCurrentFile = async stagingStatus => {
    const editor = props.workspace.getActiveTextEditor();
    let editorPath = editor?.getPath();
    if (!editor || !editorPath) return;
    const absFilePath = await index$1.libExports.realpath(editorPath);
    const repoPath = props.repository.getWorkingDirectoryPath();
    if (repoPath === null) {
      // const [projectPath] = props.project.relativizePath(editorPath);
      const notification = props.notifications.addInfo("Hmm, there's nothing to compare this file to", {
        description: 'You can create a Git repository to track changes to the files in your project.',
        dismissable: true,
        buttons: [{
          className: 'btn btn-primary',
          text: 'Create a repository now',
          onDidClick: async () => {
            notification.dismiss();
            // TODO: This runs in the scope of `GitTabView`, I think? Meaning
            // it should also live there.
            // const createdPath = await initializeRepo(projectPath);
            // // If the user confirmed repository creation for this project
            // // path, retry the operation that got them here in the first
            // // place.
            // if (createdPath === projectPath) {
            //   viewChangesForCurrentFile(stagingStatus);
            // }
          }
        }]
      });
      return;
    }
    if (absFilePath.startsWith(repoPath)) {
      const filePath = absFilePath.slice(repoPath.length + 1);
      quietlySelectItem(filePath, stagingStatus);
      const splitDirection = props.config.get(packageConfig.configKey('viewChangesForCurrentFileDiffPaneSplitDirection'));
      const pane = props.workspace.getActivePane();
      if (splitDirection === 'right') {
        pane.splitRight();
      } else if (splitDirection === 'down') {
        pane.splitDown();
      }
      const item = await props.workspace.open(lib_items_changedFileItem.buildURI(filePath, repoPath, stagingStatus), {
        pending: true,
        activatePane: true,
        activateItem: true
      });
      // TODO: Jump to the diff line matching the editor's cursor. The
      // original package called `getFilePatchLoadedPromise()` and
      // `goToDiffLine()` here, but neither was ever defined.
      // const lineNum = editor.getCursorBufferPosition().row + 1;
      if (item instanceof lib_items_changedFileItem) item.focus();
    } else {
      throw new Error(`${absFilePath} does not belong to repo ${repoPath}`);
    }
  };
  const viewUnstagedChangesForCurrentFile = () => {
    return viewChangesForCurrentFile('unstaged');
  };
  const viewStagedChangesForCurrentFile = () => {
    return viewChangesForCurrentFile('staged');
  };
  const openFiles = (filePaths, repository = props.repository) => {
    let workdirPath = repository.getWorkingDirectoryPath();
    if (!workdirPath) throw new Error('No workdir');
    let promises = filePaths.map(filePath => {
      let absolutePath = path__namespace.join(workdirPath, filePath);
      return props.workspace.open(absolutePath, {
        pending: filePaths.length === 1
      });
    });
    return Promise.all(promises);
  };
  const getUnsavedFiles = (filePaths, workdirPath) => {
    const isModifiedByPath = new Map();
    props.workspace.getTextEditors().forEach(editor => {
      isModifiedByPath.set(editor.getPath(), editor.isModified());
    });
    return filePaths.filter(filePath => {
      const absFilePath = path__namespace.join(workdirPath, filePath);
      return isModifiedByPath.get(absFilePath);
    });
  };
  const ensureNoUnsavedFiles = (filePaths, message, workdirPath = props.repository.getWorkingDirectoryPath()) => {
    if (!workdirPath) return true;
    const unsavedFiles = getUnsavedFiles(filePaths, workdirPath).map(filePath => `\`${filePath}\``).join('<br>');
    if (unsavedFiles.length) {
      props.notifications.addError(message, {
        description: `You have unsaved changes in:<br>${unsavedFiles}.`,
        dismissable: true
      });
      return false;
    } else {
      return true;
    }
  };
  const discardWorkDirChangesForPaths = async filePaths => {
    const destructiveAction = () => {
      return props.repository.discardWorkDirChangesForPaths(filePaths);
    };
    await props.repository.storeBeforeAndAfterBlobs(filePaths, () => ensureNoUnsavedFiles(filePaths, 'Cannot discard changes in selected files.'), destructiveAction);
  };
  const discardLines = async (multiFilePatch, lines, repository = props.repository) => {
    // For now we only support discarding rows for `MultiFilePatch`es that
    // contain a single file patch.
    //
    // The only way to access this method from the UI is to be in a
    // `ChangedFileItem`, which has only a single file patch.
    if (multiFilePatch.getFilePatches().length !== 1) {
      return Promise.resolve(null);
    }
    const filePath = multiFilePatch.getFilePatches()[0].getPath();
    if (!filePath) {
      throw new Error('Invalid file path');
    }
    const destructiveAction = async () => {
      const discardFilePatch = multiFilePatch.getUnstagePatchForLines(lines);
      await repository.applyPatchToWorkdir(discardFilePatch);
    };
    return await repository.storeBeforeAndAfterBlobs([filePath], () => ensureNoUnsavedFiles([filePath], 'Cannot discard lines.', repository.getWorkingDirectoryPath()), destructiveAction, filePath);
  };
  const getFilePathsForLastDiscard = (partialDiscardFilePath = null) => {
    if (partialDiscardFilePath) {
      let lastSnapshot = props.repository.getLastHistorySnapshots(partialDiscardFilePath);
      if (!lastSnapshot) return [];
      return [lastSnapshot.filePath];
    } else {
      let lastSnapshots = props.repository.getLastHistorySnapshots(null);
      return lastSnapshots.map(snapshot => snapshot.filePath);
    }
  };
  const undoLastDiscard = async (partialDiscardFilePath = null, repository = props.repository) => {
    const filePaths = getFilePathsForLastDiscard(partialDiscardFilePath);
    try {
      const results = await repository.restoreLastDiscardInTempFiles(() => ensureNoUnsavedFiles(filePaths, 'Cannot undo last discard.'), partialDiscardFilePath);
      // @ts-ignore TODO: Fix models.
      if (results.length === 0) return;
      await proceedOrPromptBasedOnResults(results, partialDiscardFilePath);
    } catch (e) {
      if (!lib_compositeGitStrategy.GitError.is(e)) {
        console.error(e);
        return;
      }
      if (e.stdErr.match(/fatal: Not a valid object name/)) {
        cleanUpHistoryForFilePaths(filePaths, partialDiscardFilePath);
      } else {
        // eslint-disable-next-line no-console
        console.error(e);
      }
    }
  };
  const proceedOrPromptBasedOnResults = async (results, partialDiscardFilePath = null) => {
    const conflicts = results.filter(({
      conflict
    }) => conflict);
    if (conflicts.length === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
    } else {
      await promptAboutConflicts(results, conflicts, partialDiscardFilePath);
    }
  };
  const promptAboutConflicts = async (results, conflicts, partialDiscardFilePath = null) => {
    const conflictedFiles = conflicts.map(({
      filePath
    }) => `\t${filePath}`).join('\n');
    const choice = props.confirm({
      message: 'Undoing will result in conflicts...',
      detailedMessage: `for the following files:\n${conflictedFiles}\n` + 'Would you like to apply the changes with merge conflict markers, ' + 'or open the text with merge conflict markers in a new file?',
      buttons: ['Merge with conflict markers', 'Open in new file', 'Cancel']
    });
    // @ts-ignore Update @pulsar-edit/types
    if (choice === 0) {
      await proceedWithLastDiscardUndo(results, partialDiscardFilePath);
      // @ts-ignore Update @pulsar-edit/types
    } else if (choice === 1) {
      await openConflictsInNewEditors(conflicts.map(({
        resultPath
      }) => resultPath));
    }
  };
  const cleanUpHistoryForFilePaths = (filePaths, partialDiscardFilePath = null) => {
    props.repository.clearDiscardHistory(partialDiscardFilePath);
    const filePathsStr = filePaths.map(filePath => `\`${filePath}\``).join('<br>');
    props.notifications.addError('Discard history has expired.', {
      description: `Cannot undo discard for<br>${filePathsStr}<br>Stale discard history has been deleted.`,
      dismissable: true
    });
  };
  const proceedWithLastDiscardUndo = async (results, partialDiscardFilePath = null) => {
    const promises = results.map(async result => {
      const {
        filePath,
        resultPath,
        deleted,
        conflict,
        theirsSha,
        commonBaseSha,
        currentSha
      } = result;
      let workdirPath = props.repository.getWorkingDirectoryPath();
      if (!workdirPath) {
        return Promise.reject(new Error('Could not get workdir path'));
      }
      const absFilePath = path__namespace.join(workdirPath, filePath);
      if (deleted && resultPath === null) {
        await index$1.libExports.remove(absFilePath);
      } else {
        await index$1.libExports.copy(resultPath, absFilePath);
      }
      if (!currentSha) {
        throw new Error('Missing currentSha');
      }
      if (conflict) {
        await props.repository.writeMergeConflictToIndex(filePath, commonBaseSha, currentSha, theirsSha);
      }
    });
    await Promise.all(promises);
    // @ts-ignore Fix models.
    await props.repository.popDiscardHistory(partialDiscardFilePath);
  };
  const openConflictsInNewEditors = async resultPaths => {
    const editorPromises = resultPaths.map(resultPath => {
      return props.workspace.open(resultPath);
    });
    return await Promise.all(editorPromises);
  };
  // TODO
  const reportRelayError = (friendlyMessage, err) => {
    const opts = {
      dismissable: true
    };
    if (err.network) {
      // Offline
      opts.icon = 'alignment-unalign';
      opts.description = "It looks like you're offline right now.";
    } else if (err.responseText) {
      // Transient error like a 500 from the API
      opts.description = 'The GitHub API reported a problem.';
      opts.detail = err.responseText;
    } else if (err.errors) {
      // GraphQL errors
      opts.detail = err.errors.map(e => e.message).join('\n');
    } else {
      opts.detail = err.stack;
    }
    props.notifications.addError(friendlyMessage, opts);
  };
  /**
   * Asynchronously count the conflict markers present in the file specified by
   * the full path.
   */
  const refreshResolutionProgress = fullPath => {
    const readStream = index$1.libExports.createReadStream(fullPath, {
      encoding: 'utf8'
    });
    return lib_models_conflicts_conflict.default.countFromStream(readStream).then(count => {
      props.resolutionProgress.reportMarkerCount(fullPath, count);
    });
  };
  const openTabs = async () => {
    if (props.startOpen) {
      await Promise.all([gitTabTracker.ensureRendered()
      // githubTabTracker.ensureRendered()
      ]);
    }
    if (props.startRevealed) {
      let uris = [lib_items_gitTabItem.buildURI()
      // GithubTabItem.buildURI()
      ];
      let docks = new Set(uris.map(uri => props.workspace.paneContainerForURI(uri)).filter(container => isDock(container)));
      for (let dock of docks) dock.show();
    }
  };
  const clearGithubToken = () => {
    props.loginModel.removeToken('https://api.github.com');
  };
  const [rendered, setRendered] = solid.createSignal(false);
  // For some reason, `onMount` is firing before this component has actually
  // rendered. Like, immediately. So it's not fit for our purpose.
  //
  // We want to automatically create the Git and GitHub tabs in the dock upon
  // activation; but if we act too soon, the `PaneItem` components declared
  // below will not have had their chance to register openers for their various
  // URI patterns. So it's important that we wait until they've all rendered
  // for the first time.
  //
  // So we pass a function ref to a dummy element and have it trigger a signal.
  // Thus do we guarantee that the `PaneItem`s will have registered openers
  // before we try to open these tabs.
  solid.createEffect(() => {
    if (!rendered()) return;
    openTabs();
  });
  let lastChangeStateSub = new atom.Disposable();
  // Keep track of the repository state. We especially care about when the
  // state becomes `Present`, since that indicates a working `git` repository.
  const [repositoryState, setRepositoryState] = solid.createSignal(props.repository.state);
  // Ensure we react to state changes in the repository, since that can
  // happen without the repository object itself changing. But whenever the
  // actual repository instance _does_ change, we need to re-attach this state-
  // change listener.
  solid.createEffect(solid.on(() => props.repository, current => {
    lastChangeStateSub.dispose();
    let newSub = current.onDidChangeState(({
      to
    }) => {
      setRepositoryState(to);
    });
    subscriptions.add(newSub);
  }));
  const getCurrentWorkDirs = () => {
    return props.workdirContextPool.getCurrentWorkDirs();
  };
  const onDidChangeWorkDirs = callback => {
    return props.workdirContextPool.onDidChangePoolContexts(callback);
  };
  const onConsumeStatusBar = _statusBar => {
    // statusBar?.disableGitInfoTile?.();
  };
  CONSOLE.warn(tag, 'About to return JSX!', performance.now());
  return [[solid.createComponent(lib_atom_commands.default, {
    get registry() {
      return props.commands;
    },
    target: "atom-workspace",
    get children() {
      return [solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-commit-preview",
        callback: toggleCommitPreviewItem
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:logout",
        callback: clearGithubToken
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:show-waterfall-diagnostics",
        callback: showWaterfallDiagnostics
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:show-cache-diagnostics",
        callback: showCacheDiagnostics
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-git-tab",
        get callback() {
          return gitTabTracker.toggle;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-git-tab-focus",
        get callback() {
          return gitTabTracker.toggleFocus;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-github-tab",
        get callback() {
          return githubTabTracker.toggle;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:toggle-github-tab-focus",
        get callback() {
          return githubTabTracker.toggleFocus;
        }
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:initialize",
        callback: () => openInitializeDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:clone",
        callback: () => openCloneDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:open-issue-or-pull-request",
        callback: () => openIssueishDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:open-commit",
        callback: () => openCommitDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:create-repository",
        callback: () => openCreateDialog()
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:view-unstaged-changes-for-current-file",
        callback: viewUnstagedChangesForCurrentFile
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:view-staged-changes-for-current-file",
        callback: viewStagedChangesForCurrentFile
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:close-all-diff-views",
        callback: destroyFilePatchPaneItems
      }), solid.createComponent(lib_atom_commands.Command, {
        command: "github-solidjs:close-empty-diff-views",
        callback: destroyEmptyFilePatchPaneItems
      })];
    }
  }), solid.createComponent(lib_views_observeModel, {
    get model() {
      return props.repository;
    },
    fetchData: fetchData,
    children: data => {
      if (!data || !data.isPublishable || !data.remotes.filter(r => r.isGithubRepo()).isEmpty()) {
        return null;
      }
      return (// @ts-ignore Will fix in @pulsar-edit/types
        solid.createComponent(lib_atom_commands.default, {
          get registry() {
            return props.commands;
          },
          target: "atom-workspace",
          get children() {
            return solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:publish-repository",
              callback: () => openPublishDialog(props.repository)
            });
          }
        })
      );
    }
  })], solid.createComponent(lib_atom_statusBar, {
    "class": "github-StatusBarTileController",
    get statusBar() {
      return props.statusBar;
    },
    onConsumeStatusBar: onConsumeStatusBar,
    get children() {
      return solid.createComponent(lib_controllers_statusBarTileController, {
        get workspace() {
          return props.workspace;
        },
        get repository() {
          return props.repository;
        },
        get commands() {
          return props.commands;
        },
        get notifications() {
          return props.notifications;
        },
        get tooltips() {
          return props.tooltips;
        },
        get confirm() {
          return props.confirm;
        },
        get toggleGitTab() {
          return gitTabTracker.toggle;
        },
        get toggleGithubTab() {
          return githubTabTracker.toggle;
        }
      });
    }
  }), [solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: lib_items_gitTabItem,
    children: item => solid.createComponent(GitTabItemView, {
      item: item,
      get workspace() {
        return props.workspace;
      },
      get commands() {
        return props.commands;
      },
      get notifications() {
        return props.notifications;
      },
      get tooltips() {
        return props.tooltips;
      },
      get grammars() {
        return props.grammars;
      },
      get project() {
        return props.project;
      },
      get confirm() {
        return props.confirm;
      },
      get config() {
        return props.config;
      },
      get repository() {
        return props.repository;
      },
      get repositoryState() {
        return repositoryState();
      },
      get loginModel() {
        return props.loginModel;
      },
      get contextLocked() {
        return props.contextLocked;
      },
      get resolutionProgress() {
        return props.resolutionProgress;
      },
      get changeWorkingDirectory() {
        return props.changeWorkingDirectory;
      },
      get setContextLock() {
        return props.setContextLock;
      },
      openInitializeDialog: openInitializeDialog,
      get ensureGitTab() {
        return gitTabTracker.ensureVisible;
      },
      openFiles: openFiles,
      discardWorkDirChangesForPaths: discardWorkDirChangesForPaths,
      undoLastDiscard: undoLastDiscard,
      refreshResolutionProgress: refreshResolutionProgress,
      get currentWorkDir() {
        return props.currentWorkDir;
      },
      getCurrentWorkDirs: getCurrentWorkDirs,
      onDidChangeWorkDirs: onDidChangeWorkDirs
    })
  }), solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: lib_items_githubTabItem,
    children: item => solid.createComponent(GithubTabItemView, {
      item: item,
      get workspace() {
        return props.workspace;
      },
      get repository() {
        return props.repository;
      },
      get loginModel() {
        return props.loginModel;
      },
      get commands() {
        return props.commands;
      },
      get currentWorkDir() {
        return props.currentWorkDir;
      },
      getCurrentWorkDirs: getCurrentWorkDirs,
      onDidChangeWorkDirs: onDidChangeWorkDirs,
      get contextLocked() {
        return props.contextLocked;
      },
      get setContextLock() {
        return props.setContextLock;
      },
      get changeWorkingDirectory() {
        return props.changeWorkingDirectory;
      },
      openCreateDialog: openCreateDialog,
      openPublishDialog: openPublishDialog,
      openCloneDialog: openCloneDialog,
      get openGitTab() {
        return gitTabTracker.toggleFocus;
      }
    })
  }), solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: lib_items_changedFileItem,
    children: item => solid.createComponent(ChangedFileItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      get tooltips() {
        return props.tooltips;
      },
      get commands() {
        return props.commands;
      },
      get keymaps() {
        return props.keymaps;
      },
      get workspace() {
        return props.workspace;
      },
      get config() {
        return props.config;
      },
      discardLines: discardLines,
      undoLastDiscard: undoLastDiscard,
      surfaceFileAtPath: surfaceFromFileAtPath
    })
  }), solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: lib_items_commitPreviewItem,
    children: item => solid.createComponent(CommitPreviewItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      get workspace() {
        return props.workspace;
      },
      get commands() {
        return props.commands;
      },
      get keymaps() {
        return props.keymaps;
      },
      get tooltips() {
        return props.tooltips;
      },
      get config() {
        return props.config;
      },
      discardLines: discardLines,
      undoLastDiscard: undoLastDiscard,
      surfaceToCommitPreviewButton: surfaceToCommitPreviewButton
    })
  }), solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: lib_items_commitDetailItem,
    children: item => solid.createComponent(CommitDetailItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      get workspace() {
        return props.workspace;
      },
      get commands() {
        return props.commands;
      },
      get keymaps() {
        return props.keymaps;
      },
      get tooltips() {
        return props.tooltips;
      },
      get config() {
        return props.config;
      },
      surfaceCommit: surfaceToRecentCommit
    })
  }), solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: lib_items_issueishDetailItem.default,
    children: item => solid.createComponent(IssueishDetailItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      get loginModel() {
        return props.loginModel;
      },
      get workspace() {
        return props.workspace;
      },
      get commands() {
        return props.commands;
      },
      get keymaps() {
        return props.keymaps;
      },
      get tooltips() {
        return props.tooltips;
      },
      get config() {
        return props.config;
      }
    })
  }), solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: lib_items_reviewsItem,
    children: item => solid.createComponent(ReviewsItemView, {
      item: item,
      get workdirContextPool() {
        return props.workdirContextPool;
      },
      get loginModel() {
        return props.loginModel;
      },
      get workspace() {
        return props.workspace;
      },
      get tooltips() {
        return props.tooltips;
      },
      get config() {
        return props.config;
      },
      get commands() {
        return props.commands;
      },
      get confirm() {
        return props.confirm;
      }
    })
  }), solid.createComponent(PaneItemHost, {
    get workspace() {
      return props.workspace;
    },
    type: GitTimingsItem,
    children: () => solid.createComponent(lib_views_gitTimingsView.default.View, {})
  })], solid.createComponent(lib_controllers_dialogsController.default, {
    get loginModel() {
      return props.loginModel;
    },
    get currentWindow() {
      return props.currentWindow;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get config() {
      return props.config;
    },
    request: currentDialogRequest
  }), solid.createComponent(solid.Show, {
    get when() {
      return props.repository;
    },
    get children() {
      return [solid.createComponent(lib_controllers_repositoryConflictController, {
        get workspace() {
          return props.workspace;
        },
        get config() {
          return props.config;
        },
        get repository() {
          return props.repository;
        },
        get resolutionProgress() {
          return props.resolutionProgress;
        },
        refreshResolutionProgress: refreshResolutionProgress,
        get commands() {
          return props.commands;
        }
      }), solid.createComponent(lib_containers_commentDecorationsContainer, {
        get workspace() {
          return props.workspace;
        },
        get commands() {
          return props.commands;
        },
        get localRepository() {
          return props.repository;
        },
        get loginModel() {
          return props.loginModel;
        },
        reportRelayError: reportRelayError
      })];
    }
  }), (() => {
    var _el$ = _tmpl$();
    web.use(_node => setRendered(true), _el$);
    return _el$;
  })()];
}
class TabTracker {
  constructor(name, {
    getWorkspace,
    uri
  }) {
    lib_helpers.autobind(this, 'toggle', 'toggleFocus', 'ensureVisible');
    this.name = name;
    this.getWorkspace = getWorkspace;
    this.uri = uri;
  }
  async toggle() {
    const focusToRestore = document.activeElement;
    let shouldRestoreFocus = false;
    // “Rendered” means the dock item is being rendered, whether or not the
    // dock is visible or the item is visible within its dock.
    //
    // “Visible” means the item is active and the dock item is active within
    // its dock.
    const wasRendered = this.isRendered();
    const wasVisible = this.isVisible();
    if (!wasRendered || !wasVisible) {
      // Not rendered, or rendered but not an active item in a visible dock.
      await this.reveal();
      shouldRestoreFocus = true;
    } else {
      // Rendered and an active item within a visible dock.
      this.hide();
      shouldRestoreFocus = false;
    }
    if (shouldRestoreFocus) {
      process.nextTick(() => {
        if (focusToRestore instanceof HTMLElement) {
          focusToRestore.focus();
        }
      });
    }
  }
  async toggleFocus() {
    const hadFocus = this.hasFocus();
    await this.ensureVisible();
    if (hadFocus) {
      let workspaceOrCenter = this.getWorkspace();
      if (workspaceOrCenter.getCenter) {
        workspaceOrCenter = workspaceOrCenter.getCenter();
      }
      workspaceOrCenter.getActivePane().activate();
    } else {
      this.focus();
    }
  }
  async ensureVisible() {
    if (!this.isVisible()) {
      await this.reveal();
      return true;
    }
    return false;
  }
  ensureRendered() {
    return this.getWorkspace().open(this.uri, {
      searchAllPanes: true,
      activateItem: false,
      activatePane: false
    });
  }
  reveal() {
    return this.getWorkspace().open(this.uri, {
      searchAllPanes: true,
      activateItem: true,
      activatePane: true
    });
  }
  hide() {
    return this.getWorkspace().hide(this.uri);
  }
  focus() {
    this.getComponent().restoreFocus();
  }
  getItem() {
    const pane = this.getWorkspace().paneForURI(this.uri);
    if (!pane) {
      return null;
    }
    const paneItem = pane.itemForURI(this.uri);
    if (!paneItem) {
      return null;
    }
    return paneItem;
  }
  /** The tracked item, if it exists. Both dock items are `BasePaneItem`s. */
  getComponent() {
    return this.getItem();
  }
  getDOMElement() {
    const paneItem = this.getItem();
    if (!paneItem) return null;
    return paneItem.getElement?.() ?? null;
  }
  isRendered() {
    return !!this.getWorkspace().paneForURI(this.uri);
  }
  isVisible() {
    const workspace = this.getWorkspace();
    return workspace.getPaneContainers().filter(c => c === workspace.getCenter() || isDock(c) && c.isVisible()).some(container => container.getPanes().some(pane => {
      const item = pane.getActiveItem();
      return item && item.getURI?.() === this.uri;
    }));
  }
  hasFocus() {
    const root = this.getDOMElement();
    return root?.contains(document.activeElement) ?? false;
  }
}
function isDock(item) {
  return typeof item.show === 'function';
}

exports.GitTimingsItem = GitTimingsItem;
exports.RootController = RootController;
