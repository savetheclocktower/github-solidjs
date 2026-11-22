import classnames from 'classnames';
import { type Ref } from 'solid-js';

import { AbstractBranch } from '../models/branch';

interface BranchViewProps {
  currentBranch: AbstractBranch;
  ref?: Ref<HTMLDivElement>;
}

export default function BranchView(props: BranchViewProps) {
  let classNames = () =>
    classnames('github-branch', 'inline-block', {
      'github-branch-detached': props.currentBranch.isDetached()
    });

  let ref: HTMLDivElement | undefined;

  return (
    <div class={classNames()} ref={ref}>
      <span class="icon icon-git-branch" />
      <span class="branch-label">{props.currentBranch.getName()}</span>
    </div>
  );
}
