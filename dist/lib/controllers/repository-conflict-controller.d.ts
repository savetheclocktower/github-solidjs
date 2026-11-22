import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository from '../models/repository';
interface RepositoryConflictControllerProps {
    resolutionProgress: ResolutionProgress;
    repository: Repository;
    refreshResolutionProgress(fullPath: string): unknown;
}
export default function RepositoryConflictController(rawProps: RepositoryConflictControllerProps): import("solid-js").JSX.Element;
export {};
