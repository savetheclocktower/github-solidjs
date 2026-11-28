import {
  CompositeDisposable,
  Disposable,
  Grammar,
  TextBuffer,
  TextEditor
} from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { createEffect, createSignal, on, onCleanup, onMount } from 'solid-js';

import { useAtom } from '../atom-environment';

import { AbstractAuthor } from '../models/author';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import Repository from '../models/repository';

// import { GitError } from '../git-shell-out-strategy';
import useIsActivePaneItem from '../hooks/use-is-active-pane-item';
import CommitPreviewItem from '../items/commit-preview-item';
import { configKey } from '../package-config';
import Console from '../utils/console';
import CommitView from '../views/commit-view';

const DEBUG = false;
const CONSOLE = new Console('[CommitController]', { enabled: DEBUG });

export const COMMIT_GRAMMAR_SCOPE = 'text.git-commit';

function chomp(line: string) {
  if (!line.endsWith('\n')) return line;
  return line.substring(0, line.length - 1);
}

function wrapCommitMessage(message: string) {
  // Hard wrap message (except for first line) at 72 characters.
  const results: string[] = [];

  const lines = message.split('\n');
  for (const [index, line] of lines.entries()) {
    if (line.length <= 72 || index === 0) {
      results.push(line);
    } else {
      const matches = line.match(/.{1,72}(\s|$)|\S+?(\s|$)/g);
      if (!matches) continue;
      for (const match of matches) {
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
  mentionableUsers: AbstractAuthor[];
  selectedCoAuthors: AbstractAuthor[];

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
  const subs = new CompositeDisposable();
  const { commands, config, grammars, tooltips, workspace } = useAtom();

  // Pulsar doesn't tell us reactively which editors are open, so note when
  // that might have changed. (Read by `isCommitMessageEditorExpanded`.)
  const [editorsChanged, noteEditorsChanged] = createSignal(undefined, {
    equals: false
  });

  // Initial buffer value will be seeded by the effect just below.
  const commitMessageBuffer = new TextBuffer({ text: '' });

  createEffect(
    on(
      () => props.repository,
      (repo) => {
        const sync = () =>
          commitMessageBuffer.setTextViaDiff(repo.getCommitMessage());
        sync();
        const sub = repo.onDidUpdate(sync);
        onCleanup(() => sub.dispose());
        // previewWatcher.setPattern(CommitPreviewItem.buildURI(repo.getWorkingDirectoryPath()));
      }
    )
  );

  const handleMessageChange = () => {
    if (!props.repository.isPresent()) return;
    setCommitMessage(commitMessageBuffer.getText(), { suppressUpdate: true });
  };

  // const previewWatcher = watchWorkspaceItem(
  //   workspace,
  //   CommitPreviewItem.buildURI(props.repository.getWorkingDirectoryPath()),
  //
  //   'commitPreviewActive'
  // );

  // subs.add(previewWatcher);

  // eslint-disable-next-line solid/reactivity -- runs at event time
  subs.add(commitMessageBuffer.onDidChange(handleMessageChange));

  onCleanup(() => subs.dispose());

  onMount(() => {
    subs.add(
      // eslint-disable-next-line solid/reactivity -- runs at event time
      workspace.onDidAddTextEditor(({ textEditor }) => {
        noteEditorsChanged();
        if (
          props.repository.isPresent() &&
          textEditor.getPath() === getCommitMessagePath()
        ) {
          const grammar = grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
          if (grammar) textEditor.setGrammar(grammar);
        }
      }),
      // eslint-disable-next-line solid/reactivity -- runs at event time
      workspace.onDidDestroyPaneItem(async ({ item }) => {
        if (!itemHasPath(item)) return;
        noteEditorsChanged();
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
    (item) =>
      item instanceof CommitPreviewItem &&
      item.getWorkingDirectory() ===
        (props.repository.getWorkingDirectoryPath() ?? '')
  );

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
      const wrapMessage = config.get(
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

  const getCommitMessagePath = () => {
    const workdir = props.repository.getGitDirectoryPath();
    // if (!workdir) throw new Error('Workdir not known');
    return path.join(workdir ?? '', 'ATOM_COMMIT_EDITMSG');
  };

  const getCommitMessageEditors = () => {
    if (!repo().isPresent()) return [];
    return workspace
      .getTextEditors()
      .filter((editor) => editor.getPath() === getCommitMessagePath());
  };

  const toggleExpandedCommitMessageEditor = async (messageFromBox: string) => {
    if (isCommitMessageEditorExpanded()) {
      if (commitMessageEditorIsInForeground()) {
        await closeAllOpenCommitMessageEditors();
        noteEditorsChanged();
      } else {
        activateCommitMessageEditor();
      }
    } else {
      await openCommitMessageEditor(messageFromBox);
      noteEditorsChanged();
    }
  };

  const isCommitMessageEditorExpanded = () => {
    editorsChanged();
    return getCommitMessageEditors().length > 0;
  };

  const commitMessageEditorIsInForeground = () => {
    const commitMessageEditorsInForeground = workspace
      .getPanes()
      .map((pane) => pane.getActiveItem())
      .filter(
        (item) => itemHasPath(item) && item.getPath() === getCommitMessagePath()
      );
    return commitMessageEditorsInForeground.length > 0;
  };

  const activateCommitMessageEditor = () => {
    for (let pane of workspace.getPanes()) {
      let editor = pane
        .getItems()
        .find(
          (item) =>
            itemHasPath(item) && item.getPath() === getCommitMessagePath()
        );
      if (editor) {
        pane.activate();
        pane.activateItem(editor);
        return;
      }
    }
  };

  // Pulsar prompts to save only when closing the last editor for a buffer,
  // and a closed editor lets go of its buffer a moment after it's destroyed.
  // So close all but one, wait for the buffer to notice, then close the last
  // so that Pulsar can prompt for any unsaved changes.
  const closeAllOpenCommitMessageEditors = async () => {
    let editors = getCommitMessageEditors();
    let last = editors.pop();
    if (!last) return;

    for (let editor of editors) {
      let pane = workspace.paneForItem(editor);
      if (pane && !(await pane.destroyItem(editor))) pane.activateItem(editor);
    }

    await untilSoleEditor(last.getBuffer());

    let pane = workspace.paneForItem(last);
    if (pane && !(await pane.destroyItem(last))) pane.activateItem(last);
  };




  let grammarSubscription: Disposable | undefined;

  const openCommitMessageEditor = async (messageFromBox: string) => {
    await fs.writeFile(getCommitMessagePath(), messageFromBox, 'utf8');
    const commitEditor = await workspace.open(getCommitMessagePath());

    const grammar = grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
    if (grammar && commitEditor instanceof TextEditor) {
      commitEditor.setGrammar(grammar);
    } else {
      grammarSubscription = grammars.onDidAddGrammar(grammarAdded);
      subs.add(grammarSubscription);
    }
  };

  const grammarAdded = (grammar: Grammar) => {
    if (grammar.scopeName !== COMMIT_GRAMMAR_SCOPE) return;
    grammarSubscription?.dispose();
    for (const editor of getCommitMessageEditors()) {
      editor.setGrammar(grammar);
    }
  };

  const toggleCommitPreview = () => {
    const uri = CommitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    if (workspace.hide(uri)) {
      return Promise.resolve();
    } else {
      return workspace.open(uri, { searchAllPanes: true, pending: true });
    }
  };

  const activateCommitPreview = async () => {
    const uri = CommitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    // @ts-ignore Bad API definition
    return await workspace.open(uri, {
      searchAllPanes: true,
      pending: true,
      activate: true
    });
  };

  return (
    <CommitView
      ref={refCommitView}
      stagedChangesExist={props.stagedChangesExist}
      mergeConflictsExist={props.mergeConflictsExist}
      prepareToCommit={props.prepareToCommit}
      commit={commit}
      abortMerge={props.abortMerge}
      maximumCharacterLimit={72}
      messageBuffer={commitMessageBuffer}
      isMerging={props.isMerging}
      isCommitting={operationStates().isCommitInProgress()}
      lastCommit={props.lastCommit}
      currentBranch={props.currentBranch}
      toggleExpandedCommitMessageEditor={toggleExpandedCommitMessageEditor}
      deactivateCommitBox={isCommitMessageEditorExpanded()}
      mentionableUsers={props.mentionableUsers}
      selectedCoAuthors={props.selectedCoAuthors}
      updateSelectedCoAuthors={props.updateSelectedCoAuthors}
      toggleCommitPreview={toggleCommitPreview}
      activateCommitPreview={activateCommitPreview}
      commitPreviewActive={isActivePaneItem()}
    />
  );
}

// CommitController.focus = { ...CommitView.focus };

/**
 * Resolves once `buffer` has at most one editor, or after about a second.
 * (`hasMultipleEditors` is undocumented; it compares the buffer's refcount.)
 */
async function untilSoleEditor(buffer: TextBuffer) {
  // @ts-ignore Undocumented API
  let shared = () => buffer.hasMultipleEditors() as boolean;
  for (let i = 0; i < 100 && shared(); i++) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

function itemHasPath(item: any): item is { getPath(): string } {
  return item && 'getPath' in item && typeof item.getPath === 'function';
}
