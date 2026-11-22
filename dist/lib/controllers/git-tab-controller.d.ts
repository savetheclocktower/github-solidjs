import { GitTabContainerData, GitTabContainerProps } from '../containers/git-tab-container';
type GitTabControllerProps = GitTabContainerProps & GitTabContainerData & {
    repositoryDrift: boolean;
};
export default function GitTabController(props: GitTabControllerProps): import("solid-js").JSX.Element;
export {};
