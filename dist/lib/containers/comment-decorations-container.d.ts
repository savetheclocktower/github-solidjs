import { CommandRegistry, Workspace } from 'atom';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
interface CommentDecorationsContainerProps {
    commands: CommandRegistry;
    workspace: Workspace;
    localRepository: Repository;
    loginModel: GithubLoginModel;
    reportRelayError(friendlyMessage: string, error: any): unknown;
}
export default function CommentDecorationsContainer(props: CommentDecorationsContainerProps): null;
export {};
