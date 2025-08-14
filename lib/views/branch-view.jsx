import { mergeProps } from 'solid-js';
import classnames from 'classnames';

// currentBranch: BranchPropType
// refRoot?: function
export default function BranchView (rawProps) {
  const props = mergeProps({
    refRoot: () => {}
  }, rawProps)
  let classNames = classnames('github-branch', 'inline-block', {
    'github-branch-detached': props.currentBranch.isDetached()
  });

  let rootRef;

  // TODO: Ref reworking
  return (
    <div class={classNames} ref={rootRef}>
      <span class="icon icon-git-branch"></span>
      <span class="branch-label">{props.currentBranch.getName()}</span>
    </div>
  )
}
