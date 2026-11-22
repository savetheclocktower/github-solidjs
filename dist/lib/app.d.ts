import { PackageDelegate } from './github-package';
import GitHubLoginModel from './models/github-login-model';
export type ConfirmOptions = {
    message: string;
    detailedMessage?: string | undefined;
    buttons?: readonly string[] | undefined;
};
export type Confirm = (options: ConfirmOptions) => number | boolean;
interface AppProps {
    configDirPath: ReturnType<typeof atom.getConfigDirPath>;
    getLoadSettings: typeof atom.getLoadSettings;
    loginModel?: GitHubLoginModel;
    delegate: PackageDelegate;
}
export default function App(props: AppProps): import("solid-js").JSX.Element;
export {};
