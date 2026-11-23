import { AbstractBranch } from '../models/branch';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
interface RemoteSelectorViewProps {
    /** The repository's GitHub remotes. */
    remotes: RemoteSet;
    currentBranch: AbstractBranch;
    selectRemote(event: MouseEvent, remote: AbstractRemote): unknown;
}
/**
 * The GitHub tab's view for a repository with several GitHub remotes and none
 * chosen yet. Choosing one records it in `atomGithub.currentRemote`.
 */
export default function RemoteSelectorView(props: RemoteSelectorViewProps): import("solid-js").JSX.Element;
export {};
