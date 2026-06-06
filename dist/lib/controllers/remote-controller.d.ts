import { GithubRepository, RemoteContainerProps } from '../containers/remote-container';
type RemoteControllerProps = Omit<RemoteContainerProps, 'refresher' | 'handleLogin' | 'handleLogout'> & {
    repository: GithubRepository;
};
export default function RemoteController(props: RemoteControllerProps): import("solid-js").JSX.Element;
export {};
