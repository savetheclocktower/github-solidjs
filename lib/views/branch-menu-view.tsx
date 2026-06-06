import {
  CommandRegistry,
  NotificationManager,
  TextEditorElement,
  Workspace
} from 'atom';
import classnames from 'classnames';
import { For, Show, createSignal, mergeProps } from 'solid-js';

import AtomTextEditor from '../atom/atom-text-editor';
import Commands, { Command } from '../atom/commands';

import Branch from '../models/branch';
import BranchSet from '../models/branch-set';
import Repository from '../models/repository';

import { GitError } from '../git-shell-out-strategy';
import { EMPTY_FUNCTION, eventHasTargetValue } from '../helpers';

const NULL_FUNCTION = () => null;

// ATOM ENVIRONMENT
// workspace: object
// commands: object
// notificationManager: object

// MODEL
// repository?: object
// branches: BranchSetPropType
// currentBranch: BranchPropType
// checkout?: function

interface BranchMenuViewProps {
  commands: CommandRegistry;
  notificationManager: NotificationManager;
  workspace: Workspace;

  repository?: Repository;
  branches: BranchSet;
  currentBranch: Branch;
  checkout(branchName: string, options: unknown): unknown;
}

export default function BranchMenuView(rawProps: BranchMenuViewProps) {
  const props = mergeProps(
    {
      loadingComponent: NULL_FUNCTION,
      emptyComponent: NULL_FUNCTION,
      moreComponent: NULL_FUNCTION,
      reviewsButton: NULL_FUNCTION,
      onClickItem: EMPTY_FUNCTION
    },
    rawProps
  );
  let [createNew, setCreateNew] = createSignal<boolean>(false);
  let [checkedOutBranch, setCheckedOutBranch] = createSignal<string | null>(
    null
  );

  const didSelectItem = async (event: Event) => {
    if (!eventHasTargetValue(event)) return;
    let branchName = event.target.value;
    await checkout(branchName);
  };

  const createBranch = async () => {
    if (!refEditorElement) return;
    if (createNew()) {
      let branchName = refEditorElement.getModel().getText().trim();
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

  const checkout = async (
    branchName: string,
    options: {
      createNew?: boolean;
      startPoint?: string;
      track?: boolean;
    } = {}
  ) => {
    if (!refEditorElement) return;
    refEditorElement.classList.remove('is-focused');
    // TODO: Weird promise magic
    setCheckedOutBranch(branchName);
    try {
      await props.checkout(branchName, options);
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      setCreateNew(false);
      refEditorElement.getModel().setText('');
    } catch (error) {
      refEditorElement.classList.add('is-focused');
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      if (!GitError.is(error)) throw error;
    }
  };

  const cancelCreateNewBranch = () => {
    setCreateNew(false);
  };

  let refEditorElement: TextEditorElement | undefined;

  let branchNames = () => {
    let result: string[] = [];
    for (let name of props.branches.getNames()) {
      if (name) result.push(name);
    }
    let checkedOutBranchName = checkedOutBranch();
    if (checkedOutBranchName) {
      result.push(checkedOutBranchName);
    } else {
      let current = currentBranchName();
      if (current && !result.includes(current)) {
        result.push(current);
      }
    }
    return result;
  };

  const currentBranchName = () => {
    return props.currentBranch.isDetached()
      ? 'detached'
      : props.currentBranch.getName();
  };

  const disableControls = () => !!checkedOutBranch();

  let branchEditorClassNames = () =>
    classnames('github-BranchMenuView-item', 'github-BranchMenuView-editor', {
      hidden: !createNew()
    });

  const branchSelectListClassNames = () =>
    classnames(
      'github-BranchMenuView-item',
      'github-BranchMenuView-select',
      'input-select',
      { hidden: !!createNew() }
    );

  const iconClassNames = () =>
    classnames('github-BranchMenuView-item', 'icon', {
      'icon-git-branch': !disableControls,
      'icon-sync': disableControls
    });

  const newBranchEditor = (
    <div class={branchEditorClassNames()}>
      <AtomTextEditor
        ref={refEditorElement}
        mini={true}
        readOnly={disableControls() ? true : undefined}
      />
    </div>
  );

  const selectBranchView = (
    <select
      class={branchSelectListClassNames()}
      onChange={didSelectItem}
      disabled={disableControls()}
      value={currentBranchName()}
    >
      <Show when={props.currentBranch.isDetached}>
        <option value="detached" disabled={true}>
          {props.currentBranch.getName()}
        </option>
      </Show>
      <For each={branchNames()}>
        {(branchName) => {
          return <option value={branchName}>{branchName}</option>;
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
        <Command command="core:cancel" callback={cancelCreateNewBranch} />
        <Command command="core:confirm" callback={createBranch} />
      </Commands>
      <div class="github-BranchMenuView-selector">
        <span class={iconClassNames()}></span>
        {newBranchEditor}
        {selectBranchView}
        <button
          type="button"
          class="github-BranchMenuView-item github-BranchMenuView-button btn"
          onClick={createBranch}
          disabled={disableControls()}
        >
          New Branch
        </button>
      </div>
    </div>
  );
}
