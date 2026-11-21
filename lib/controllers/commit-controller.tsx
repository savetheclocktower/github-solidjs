import { configKey } from '../package-config';
import {
  CommandRegistry,
  CompositeDisposable,
  Config,
  Disposable,
  Grammar,
  GrammarRegistry,
  NotificationManager,
  PaneItem,
  TextBuffer,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { createEffect, createSignal, onCleanup, onMount } from 'solid-js';

import { AbstractAuthor } from '../models/author';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import Repository from '../models/repository';
import UserStore from '../models/user-store';

// import { GitError } from '../git-shell-out-strategy';
import useIsActivePaneItem from '../hooks/use-is-active-pane-item';
import CommitPreviewItem from '../items/commit-preview-item';
import Console from '../utils/console';
import CommitView from '../views/commit-view';

let DEBUG = true;
const CONSOLE = new Console('[CommitController]', { enabled: DEBUG });

export const COMMIT_GRAMMAR_SCOPE = 'text.git-commit';

function chomp(line: string) {
  if (!line.endsWith('\n')) return line;
  return line.substring(0, line.length - 1);
}

function wrapCommitMessage(message: string) {
  // Hard wrap message (except for first line) at 72 characters.
  let results: string[] = [];

  let lines = message.split('\n');
  for (let [index, line] of lines.entries()) {
    if (line.length <= 72 || index === 0) {
      results.push(line);
    } else {
      let matches = line.match(/.{1,72}(\s|$)|\S+?(\s|$)/g);
      if (!matches) continue;
      for (let match of matches) {
        results.push(chomp(match));
      }
    }
  }
  return results.join('\n');
}

// workspace: PropTypes.object.isRequired,
// grammars: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// config: PropTypes.object.isRequired,
// tooltips: PropTypes.object.isRequired,
//
// repository: PropTypes.object.isRequired,
// isMerging: PropTypes.bool.isRequired,
// mergeConflictsExist: PropTypes.bool.isRequired,
// stagedChangesExist: PropTypes.bool.isRequired,
// lastCommit: PropTypes.object.isRequired,
// currentBranch: PropTypes.object.isRequired,
// userStore: UserStorePropType.isRequired,
// selectedCoAuthors: PropTypes.arrayOf(AuthorPropType),
// updateSelectedCoAuthors: PropTypes.func,
// prepareToCommit: PropTypes.func.isRequired,
// commit: PropTypes.func.isRequired,
// abortMerge: PropTypes.func.isRequired,

interface CommitControllerProps {
  repository: Repository;
  isMerging: boolean;
  mergeConflictsExist: boolean;
  stagedChangesExist: boolean;
  lastCommit: AbstractCommit;
  currentBranch: AbstractBranch;
  userStore: UserStore;
  selectedCoAuthors: AbstractAuthor[];

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  grammars: GrammarRegistry;
  notifications: NotificationManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  updateSelectedCoAuthors(
    selectedCoAuthors: AbstractAuthor[],
    newCoAuthor?: AbstractAuthor
  ): void;
  prepareToCommit(): unknown;
  commit(
    message: string,
    options: {
      amend?: boolean;
      verbatim?: boolean;
      coAuthors: AbstractAuthor[];
    }
  ): void;
  abortMerge(): void;
}

export default function CommitController(props: CommitControllerProps) {
  let subs = new CompositeDisposable();

  const [_key, setKey] = createSignal(0);

  const forceUpdate = () => setKey((prev) => prev + 1);

  const commitMessageBuffer = new TextBuffer({
    text: props.repository.getCommitMessage()
  });

  const handleMessageChange = () => {
    if (!props.repository.isPresent()) return;
    setCommitMessage(commitMessageBuffer.getText(), { suppressUpdate: true });
  };

  const setGrammarOnEditor = (grammar: Grammar, editor: TextEditor) => {
    let buffer = editor.getBuffer();
    // @ts-ignore Undocumented API
    buffer.setLanguageMode(
      // @ts-ignore Undocumented API
      props.grammars.languageModeForGrammarAndBuffer(grammar, editor)
    );
  };

  // const previewWatcher = watchWorkspaceItem(
  //   props.workspace,
  //   CommitPreviewItem.buildURI(props.repository.getWorkingDirectoryPath()),
  //
  //   'commitPreviewActive'
  // );

  // subs.add(previewWatcher);
  subs.add(commitMessageBuffer.onDidChange(handleMessageChange));

  onCleanup(() => subs.dispose());

  onMount(() => {
    subs.add(
      props.workspace.onDidAddTextEditor(({ textEditor }) => {
        CONSOLE.warn('Text editor added?', textEditor, textEditor?.getPath?.());
        if (
          props.repository.isPresent() &&
          textEditor.getPath() === getCommitMessagePath()
        ) {
          let grammar =
            props.grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
          if (grammar) setGrammarOnEditor(grammar, textEditor);
        }
      }),
      props.workspace.onDidDestroyPaneItem(async ({ item }) => {
        if (!itemHasPath(item)) return;
        if (
          props.repository.isPresent() &&
          item.getPath?.() === getCommitMessagePath() &&
          getCommitMessageEditors().length === 0
        ) {
          // We closed the last editor pointing to the commit message file.
          try {
            commitMessageBuffer.setText(
              await fs.readFile(getCommitMessagePath(), { encoding: 'utf8' })
            );
          } catch (error: any) {
            if (error.code !== 'ENOENT') throw error;
          }
        }
      })
    );
  });

  const operationStates = () => props.repository.getOperationStates();

  let refCommitView;

  // Whether this repository's commit preview is showing.
  const isActivePaneItem = useIsActivePaneItem(
    props.workspace,
    (item) =>
      item instanceof CommitPreviewItem &&
      item.getWorkingDirectory() ===
        (props.repository.getWorkingDirectoryPath() ?? '')
  );

  createEffect((prevRepository) => {
    commitMessageBuffer.setTextViaDiff(getCommitMessage());

    if (prevRepository !== props.repository) {
      // previewWatcher.setPattern(
      //   CommitPreviewItem.buildURI(
      //     props.repository.getWorkingDirectoryPath()
      //   )
      // );
    }
    return props.repository;
  }, props.repository);

  const repo = () => props.repository;

  const commit = (
    message: string,
    coAuthors: AbstractAuthor[] = [],
    { amend = false }: { amend?: boolean } = {}
  ) => {
    let msg, verbatim;
    if (isCommitMessageEditorExpanded()) {
      msg = getCommitMessageEditors()[0].getText();
      verbatim = false;
    } else {
      let wrapMessage = props.config.get(
        configKey('automaticCommitMessageWrapping')
      );
      msg = wrapMessage ? wrapCommitMessage(message) : message;
      verbatim = true;
    }
    return props.commit(msg.trim(), { amend, coAuthors, verbatim });
  };

  const setCommitMessage = (
    message: string,
    options: { suppressUpdate?: boolean } = {}
  ) => {
    if (!repo().isPresent()) return;
    repo().setCommitMessage(message, options);
  };

  const getCommitMessage = () => {
    return repo().getCommitMessage();
  };

  const getCommitMessagePath = () => {
    let workdir = props.repository.getGitDirectoryPath();
    // if (!workdir) throw new Error('Workdir not known');
    return path.join(workdir ?? '', 'ATOM_COMMIT_EDITMSG');
  };

  const getCommitMessageEditors = () => {
    if (repo().isPresent()) return [];
    return props.workspace
      .getTextEditors()
      .filter((editor) => editor.getPath(), getCommitMessagePath());
  };

  const toggleExpandedCommitMessageEditor = async (messageFromBox: string) => {
    if (isCommitMessageEditorExpanded()) {
      if (commitMessageEditorIsInForeground()) {
        await closeAllOpenCommitMessageEditors();
        forceUpdate();
      } else {
        activateCommitMessageEditor();
      }
    } else {
      await openCommitMessageEditor(messageFromBox);
      forceUpdate();
    }
  };

  const isCommitMessageEditorExpanded = () => {
    return getCommitMessageEditors().length > 0;
  };

  const commitMessageEditorIsInForeground = () => {
    const commitMessageEditorsInForeground = props.workspace
      .getPanes()
      .map((pane) => pane.getActiveItem())
      .filter(
        (item) => itemHasPath(item) && item.getPath() === getCommitMessagePath()
      );
    return commitMessageEditorsInForeground.length > 0;
  };

  const activateCommitMessageEditor = () => {
    let panes = props.workspace.getPanes();
    let editor: PaneItem | null = null;
    panes.find((pane) => {
      editor =
        pane
          .getItems()
          .find(
            (item) =>
              itemHasPath(item) && item.getPath() === getCommitMessagePath()
          ) ?? null;
    });
    return !!editor;
  };

  const closeAllOpenCommitMessageEditors = () => {
    return Promise.all(
      props.workspace.getPanes().map((pane) => {
        return Promise.all(
          pane.getItems().map(async (item) => {
            if (
              itemHasPath(item) &&
              item.getPath() === getCommitMessagePath()
            ) {
              const destroyed = await pane.destroyItem(item);
              if (!destroyed) {
                pane.activateItem(item);
              }
            }
          })
        );
      })
    );
  };

  let grammarSubscription: Disposable | undefined;

  const openCommitMessageEditor = async (messageFromBox: string) => {
    await fs.writeFile(getCommitMessagePath(), messageFromBox, 'utf8');
    const commitEditor = await props.workspace.open(getCommitMessagePath());

    const grammar = props.grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
    if (grammar) {
      // @ts-ignore Bad API definition
      commitEditor.setGrammar(grammar);
    } else {
      grammarSubscription = props.grammars.onDidAddGrammar(grammarAdded);
      subs.add(grammarSubscription);
    }
  };

  const grammarAdded = (grammar: Grammar) => {
    if (grammar.scopeName !== COMMIT_GRAMMAR_SCOPE) return;
    grammarSubscription?.dispose();
    for (let editor of getCommitMessageEditors()) {
      // @ts-ignore Bad API definition
      editor.setGrammar(grammar);
    }
  };

  const toggleCommitPreview = () => {
    const uri = CommitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    if (props.workspace.hide(uri)) {
      return Promise.resolve();
    } else {
      return props.workspace.open(uri, { searchAllPanes: true, pending: true });
    }
  };

  const activateCommitPreview = async () => {
    const uri = CommitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    // @ts-ignore Bad API definition
    return await props.workspace.open(uri, {
      searchAllPanes: true,
      pending: true,
      activate: true
    });
  };

  return (
    <CommitView
      ref={refCommitView}
      workspace={props.workspace}
      tooltips={props.tooltips}
      config={props.config}
      stagedChangesExist={props.stagedChangesExist}
      mergeConflictsExist={props.mergeConflictsExist}
      prepareToCommit={props.prepareToCommit}
      commit={commit}
      abortMerge={props.abortMerge}
      commands={props.commands}
      maximumCharacterLimit={72}
      messageBuffer={commitMessageBuffer}
      isMerging={props.isMerging}
      isCommitting={operationStates().isCommitInProgress()}
      lastCommit={props.lastCommit}
      currentBranch={props.currentBranch}
      toggleExpandedCommitMessageEditor={toggleExpandedCommitMessageEditor}
      deactivateCommitBox={isCommitMessageEditorExpanded()}
      userStore={props.userStore}
      selectedCoAuthors={props.selectedCoAuthors}
      updateSelectedCoAuthors={props.updateSelectedCoAuthors}
      toggleCommitPreview={toggleCommitPreview}
      activateCommitPreview={activateCommitPreview}
      commitPreviewActive={isActivePaneItem()}
    />
  );
}

// CommitController.focus = { ...CommitView.focus };

function itemHasPath(item: any): item is { getPath(): string } {
  return item && 'getPath' in item && typeof item.getPath === 'function';
}
