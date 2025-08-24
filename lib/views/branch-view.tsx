import classnames from 'classnames';
import { Ref, mergeProps, onMount } from 'solid-js';

import { AbstractBranch } from '../models/branch';

interface BranchViewProps {
  currentBranch: AbstractBranch;
  refRoot: Ref<HTMLDivElement>;
}

export default function BranchView(rawProps: BranchViewProps) {
  const props = mergeProps(
    {
      refRoot: (_root: HTMLDivElement) => {}
    },
    rawProps
  );

  let classNames = () =>
    classnames('github-branch', 'inline-block', {
      'github-branch-detached': props.currentBranch.isDetached()
    });

  let refRoot: HTMLDivElement | undefined;

  onMount(() => {
    if (refRoot && props.refRoot) {
      if (typeof props.refRoot === 'function') {
        props.refRoot(refRoot);
      } else {
        props.refRoot = refRoot;
      }
    }
  });

  return (
    <div class={classNames()} ref={refRoot}>
      <span class="icon icon-git-branch"></span>
      <span class="branch-label">{props.currentBranch.getName()}</span>
    </div>
  );
}
