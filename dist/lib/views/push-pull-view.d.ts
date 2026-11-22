import { AbstractBranch } from '../models/branch';
import { AbstractRemote } from '../models/remote';
interface PushPullViewProps {
    currentBranch: AbstractBranch;
    currentRemote: AbstractRemote;
    isSyncing?: boolean;
    isFetching?: boolean;
    isPulling?: boolean;
    isPushing?: boolean;
    aheadCount?: number;
    behindCount?: number;
    push(options: {
        force?: boolean;
        setUpstream?: boolean;
    }): unknown;
    pull(): unknown;
    fetch(): unknown;
    originExists?: boolean;
}
export default function PushPullView(rawProps: PushPullViewProps): import("solid-js").JSX.Element;
export {};
