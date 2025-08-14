import { createEffect, createSignal, onCleanup, onMount } from 'solid-js';
import path from 'path';
import { TextBuffer } from 'atom';

import { CompositeDisposable } from 'event-kit';
import fs from 'fs-extra';

import CommitView from '../views/commit-view';
import CommitPreviewItem from '../items/commit-preview-item';
import useIsActivePaneItem from '../hooks/use-is-active-pane-item';

export const COMMIT_GRAMMAR_SCOPE = 'text.git-commit';

function wrapCommitMessage(message) {
  // Hard wrap message (except for first line) at 72 characters.
  let results = [];
  message.split('\n').forEach((line, index) => {
    if (line.length <= 72 || index === 0) {
      results.push(line);
    } else {
      const matches = line.match(/.{1,72}(\s|$)|\S+?(\s|$)/g)
        .map(match => {
          return match.endsWith('\n') ? match.substr(0, match.length - 1) : match;
        });
      results = results.concat(matches);
    }
  });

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
export default function CommitController(props) {
  let subs = new CompositeDisposable();

  const [key, setKey] = createSignal(0);

  const forceUpdate = () => setKey(prev => prev + 1);

  const commitMessageBuffer = new TextBuffer({
    text: props.repository.getCommitMessage()
  });

  const handleMessageChange = () => {
    if (!props.repository.isPresent()) return;
    setCommitMessage(
      commitMessageBuffer.getText(),
      { suppressUpdate: true }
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
        if (props.repository.isPresent() && textEditor.getPath() === getCommitMessagePath()) {
          let grammar = props.grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
          if (grammar) textEditor.setGrammar(grammar);
        }
      }),
      props.workspace.onDidDestroyPaneItem(async ({ item }) => {
        if (props.repository.isPresent() && item.getPath?.() === getCommitMessagePath() && getCommitMessageEditors().length === 0) {
          // We closed the last editor pointing to the commit message file.
          try {
            commitMessageBuffer.setText(
              await fs.readFile(getCommitMessagePath(), { encoding: 'utf8' })
            );
          } catch (error) {
            if (error.code !== 'ENOENT') throw error;
          }
        }
      })
    );
  });

  const operationStates = () => props.repository.getOperationStates();

  let refCommitView;

  const isActivePaneItem = useIsActivePaneItem(
    props.workspace,
    CommitPreviewItem.buildURI(
      props.repository.getWorkingDirectoryPath()
    )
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
  }, props.repository)

  const repo = () => props.repository;

  const commit = (message, coAuthors = [], amend = false) => {
    let msg, verbatim;
    if (isCommitMessageEditorExpanded()) {
      msg = getCommitMessageEditors()[0].getText();
      verbatim = false;
    } else {
      let wrapMessage = props.config.get('github.automaticCommitMessageWrapping');
      msg = wrapMessage ? wrapCommitMessage(message) : message;
      verbatim = true;
    }
    return props.commit(msg.trim(), { amend, coAuthors, verbatim });
  };

  const setCommitMessage = (message, options) => {
    if (!repo().isPresent()) return;
    repo().setCommitMessage(message, options);
  };

  const getCommitMessage = () => {
    return repo().getCommitMessage();
  };

  const getCommitMessagePath = () => {
    return path.join(props.repository.getGitDirectoryPath(), 'ATOM_COMMIT_EDITMSG');
  };

  const getCommitMessageEditors = () => {
    if (repo().isPresent()) return [];
    return props.workspace.getTextEditors()
      .filter(editor => editor.getPath(), getCommitMessagePath());
  };

  const toggleExpandedCommitMessageEditor = async (messageFromBox) => {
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
    const commitMessageEditorsInForeground = props.workspace.getPanes()
      .map(pane => pane.getActiveItem())
      .filter(item => item?.getPath?.() === getCommitMessagePath());
    return commitMessageEditorsInForeground.length > 0;
  };

  const activateCommitMessageEditor = () => {
    let panes = props.workspace.getPanes();
    let editor;
    let paneWithEditor = panes.find(pane => {
      editor = pane.getItems().find(item => (
        item => item.getPath?.() === getCommitMessagePath()
      ))
    });
    return !!editor;
  };

  const closeAllOpenCommitMessageEditors = () => {
    return Promise.all(
      props.workspace.getPanes().map(pane => {
        return Promise.all(
          pane.getItems().map(async item => {
            if (item?.getPath() === getCommitMessagePath()) {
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

  let grammarSubscription;

  const openCommitMessageEditor = async (messageFromBox) => {
    await fs.writeFile(getCommitMessagePath(), messageFromBox, 'utf8');
    const commitEditor = await props.workspace.open(getCommitMessagePath());

    const grammar = props.grammars.grammarForScopeName(COMMIT_GRAMMAR_SCOPE);
    if (grammar) {
      commitEditor.setGrammar(grammar);
    } else {
      grammarSubscription = props.gramars.onDidAddGrammar(grammarAdded);
      subs.add(grammarSubscription);
    }
  };

  const grammarAdded = (grammar) => {
    if (grammar.scopeName !== COMMIT_GRAMMAR_SCOPE) return;
    grammarSubscription.dispose();
    for (let editor of getCommitMessageEditors()) {
      editor.setGrammar(grammar);
    }
  };

  const toggleCommitPreview = () => {
    const uri = CommitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    if (props.workspace.hide(uri)) {
      return Promise.resolve();
    } else {
      return props.workspace.open(
        uri,
        { searchAllPanes: true, pending: true }
      );
    }
  };

  const activateCommitPreview = () => {
    const uri = CommitPreviewItem.buildURI(repo().getWorkingDirectoryPath());
    return props.workspace.open(uri, {
      searchAllPanes: true,
      pending: true,
      activate: true
    });
  };

  return (
    <CommitView
      key={key}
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
  )
}

// CommitController.focus = { ...CommitView.focus };
