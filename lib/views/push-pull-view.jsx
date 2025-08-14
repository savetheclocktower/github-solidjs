import { mergeProps } from 'solid-js';
// currentBranch: BranchPropType.isRequired,
// currentRemote: RemotePropType.isRequired,
// isSyncing: PropTypes.bool,
// isFetching: PropTypes.bool,
// isPulling: PropTypes.bool,
// isPushing: PropTypes.bool,
// behindCount: PropTypes.number,
// aheadCount: PropTypes.number,
// push: PropTypes.func.isRequired,
// pull: PropTypes.func.isRequired,
// fetch: PropTypes.func.isRequired,
// originExists: PropTypes.bool,
// tooltipManager: PropTypes.object.isRequired,
export default function PushPullView (rawProps) {
  let props = mergeProps({
    isSyncing: false,
    isFetching: false,
    isPulling: false,
    isPushing: false,
    behindCount: 0,
    aheadCount: 0
  }, rawProps);

  const onClickPush = (event) => {
    if (props.isSyncing) return;
    props.push({
      force: event.metaKey || event.ctrlKey,
      setUpstream: !props.currentRemote.isPresent()
    });
  }

  return null; // TEMP

}
