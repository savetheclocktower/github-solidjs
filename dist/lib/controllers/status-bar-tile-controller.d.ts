import Repository from '../models/repository';
interface StatusBarTileControllerProps {
    repository: Repository;
    toggleGitTab?(): unknown;
    toggleGithubTab?(): unknown;
}
export default function StatusBarTileController(rawProps: StatusBarTileControllerProps): import("solid-js").JSX.Element;
export {};
