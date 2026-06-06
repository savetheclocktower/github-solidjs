import { CommandRegistry, Config, TooltipManager, Workspace } from 'atom';
import GithubLoginModel from '../models/github-login-model';
import WorkdirContextPool from '../models/workdir-context-pool';
interface ReviewsItemViewProps {
    workdirContextPool: WorkdirContextPool;
    loginModel: GithubLoginModel;
    workspace: Workspace;
    config: Config;
    commands: CommandRegistry;
    tooltips: TooltipManager;
    confirm: typeof atom.confirm;
}
declare function ReviewsItemView(props: ReviewsItemViewProps): import("solid-js").JSX.Element;
declare const ReviewsItem: {
    URI_PATTERN: string;
    buildURI({ host, owner, repo, number, workdir }: Record<string, string>): string;
    OVERRIDES: {
        getDefaultLocation(): string;
        getPreferredWidth(): number;
    };
    View: typeof ReviewsItemView;
};
export default ReviewsItem;
