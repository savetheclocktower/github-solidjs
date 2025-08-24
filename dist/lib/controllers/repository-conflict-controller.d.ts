import { CommandRegistry, Config, Workspace } from 'atom';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository from '../models/repository';
interface RepositoryConflictControllerProps {
    commands: CommandRegistry;
    config: Config;
    workspace: Workspace;
    resolutionProgress: ResolutionProgress;
    repository: Repository;
    refreshResolutionProgress(fullPath: string): unknown;
}
export default function RepositoryConflictController(rawProps: RepositoryConflictControllerProps): import("solid-js").JSX.Element;
export {};
