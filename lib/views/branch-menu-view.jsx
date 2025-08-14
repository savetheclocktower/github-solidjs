import { For, Show, mergeProps, createSignal } from 'solid-js';
import AtomTextEditor from '../atom/atom-text-editor';
import Commands, { Command } from '../atom/commands';
import classnames from 'classnames';
import { GitError } from '../git-shell-out-strategy';

const FUNC_NULL = () => null;
const FUNC_EMPTY = () => {};

// ATOM ENVIRONMENT
// workspace: object
// commands: object
// notificationManager: object

// MODEL
// repository?: object
// branches: BranchSetPropType
// currentBranch: BranchPropType
// checkout?: function

export default function BranchMenuView (rawProps) {
  const props = mergeProps({
    loadingComponent: FUNC_NULL,
    emptyComponent: FUNC_NULL,
    moreComponent: FUNC_NULL,
    reviewsButton: FUNC_NULL,
    onClickItem: FUNC_EMPTY
  }, rawProps)
  let [createNew, setCreateNew] = createSignal(false);
  let [checkedOutBranch, setCheckedOutBranch] = createSignal(null);

  const didSelectItem = async (event) => {
    let branchName = event.target.value;
    await checkout(branchName);
  };

  const createBranch = async () => {
    if (createNew()) {
      let branchName = editorElement.getModel().getText().trim();
      await checkout(branchName, { createNew: true });
    } else {
      // TODO: Weird magic with promises
      // await new Promise((resolve) => {
      //   setCreateNew(true);
      // })
      setCreateNew(true);
      // TODO: Schedule focus
    }
  };

  const checkout = async (branchName, options = {}) => {
    editorElement.classList.remove('is-focused');
    // TODO: Weird promise magic
    setCheckedOutBranch(branchName);
    try {
      await props.checkout(branchName, options);
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      setCreateNew(false);
      editorElement.getModel().setText('');
    } catch (error) {
      editorElement.classList.add('is-focused');
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      if (!(error instanceof GitError)) {
        throw error;
      }
    }
  };


  const cancelCreateNewBranch = () => {
    setCreateNew(false);
  };

  let editorElement;

  const branchNames = props.branches.getNames().filter(Boolean);
  let currentBranchName = props.currentBranch.isDetached() ? 'detached' : props.currentBranch.getName();

  if (checkedOutBranch()) {
    currentBranchName = checkedOutBranch();
    if (!branchNames.includes(currentBranchName)) {
      branchNames.push(currentBranchName);
    }
  }
  const disableControls = !!checkedOutBranch();

  let branchEditorClassNames = classnames('github-BranchMenuView-item', 'github-BranchMenuView-editor', {
    hidden: !createNew()
  });
  const branchSelectListClassNames = classnames('github-BranchMenuView-item', 'github-BranchMenuView-select', 'input-select', {
    hidden: !!createNew()
  });
  const iconClassNames = classnames('github-BranchMenuView-item', 'icon', {
    'icon-git-branch': !disableControls,
    'icon-sync': disableControls
  });
  const newBranchEditor = (
    <div class={branchEditorClassNames}>
      <AtomTextEditor
        ref={editorElement}
        mini={true}
        readonly={disableControls ? true : undefined}
      />
    </div>
  );
  const selectBranchView = (
    <select class={branchSelectListClassNames} onChange={didSelectItem} disabled={disableControls} value={currentBranchName}>
      <Show when={props.currentBranch.isDetached}>
        <option value="detached" disabled={true}>{props.currentBranch.getName()}</option>
      </Show>
      <For each={branchNames}>
        {(branchName) => {
          return (
            <option value={branchName}>{branchName}</option>
          );
        }}
      </For>
    </select>
  );

  return (
    <div class="github-BranchMenuView">
      <Commands
        registry={props.commands}
        target=".github-BranchMenuView-editor atom-text-editor[mini]"
      >
        <Command
          command="tool-panel:unfocus"
          callback={cancelCreateNewBranch}
        />
        <Command
          command="core:cancel"
          callback={cancelCreateNewBranch}
        />
        <Command
          command="core:confirm"
          callback={createBranch}
        />
      </Commands>
      <div class="github-BranchMenuView-selector">
        <span class={iconClassNames}></span>
        {newBranchEditor}
        {selectBranchView}
        <button
          type="button"
          class="github-BranchMenuView-item github-BranchMenuView-button btn"
          onClick={createBranch}
          disabled={disableControls}
        >
          New Branch
        </button>
      </div>
    </div>
  )
}
