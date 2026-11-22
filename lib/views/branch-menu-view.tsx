import { TextEditorElement } from 'atom';
import classnames from 'classnames';
import { createSignal, For, Show } from 'solid-js';

import AtomTextEditor from '../atom/atom-text-editor';
import Commands, { Command } from '../atom/commands';
import { useAtom } from '../atom-environment';

import Branch from '../models/branch';
import BranchSet from '../models/branch-set';

import { GitError } from '../git-shell-out-strategy';
import { eventHasTargetValue } from '../helpers';

interface BranchMenuViewProps {
  branches: BranchSet;
  currentBranch: Branch;
  checkout?(branchName: string, options: unknown): unknown;
}

export default function BranchMenuView(props: BranchMenuViewProps) {
  let [createNew, setCreateNew] = createSignal<boolean>(false);
  let [checkedOutBranch, setCheckedOutBranch] = createSignal<string | null>(
    null
  );
  const { commands } = useAtom();
  let refEditorElement: TextEditorElement | undefined;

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
      setCreateNew(true);
      refEditorElement?.focus();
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
    refEditorElement?.classList.remove('is-focused');
    // TODO: Weird promise magic
    setCheckedOutBranch(branchName);
    try {
      await props.checkout?.(branchName, options);
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      setCreateNew(false);
      refEditorElement?.getModel().setText('');
    } catch (error) {
      refEditorElement?.classList.add('is-focused');
      // TODO: Weird promise magic
      setCheckedOutBranch(null);
      if (!GitError.is(error)) throw error;
    }
  };

  const cancelCreateNewBranch = () => {
    setCreateNew(false);
  };

  let branchNames = () => {
    let result: string[] = [];
    for (let name of props.branches.getNames()) {
      if (name) result.push(name);
    }
    const pending = checkedOutBranch();
    if (pending && !result.includes(pending)) {
      result.push(pending);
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
      'icon-git-branch': !disableControls(),
      'icon-sync': disableControls()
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

  const selectedBranchName = () => checkedOutBranch() ?? currentBranchName();

  const selectBranchView = (
    <select
      class={branchSelectListClassNames()}
      onChange={didSelectItem}
      disabled={disableControls()}
      value={selectedBranchName()}
    >
      <Show when={props.currentBranch.isDetached()}>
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
        registry={commands}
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
        <span class={iconClassNames()} />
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
