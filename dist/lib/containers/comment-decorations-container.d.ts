import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
interface CommentDecorationsContainerProps {
    localRepository: Repository;
    loginModel: GithubLoginModel;
}
export default function CommentDecorationsContainer(props: CommentDecorationsContainerProps): null;
export {};
