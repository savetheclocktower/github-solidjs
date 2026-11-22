import GithubLoginModel from '../models/github-login-model';
import WorkdirContextPool from '../models/workdir-context-pool';
import IssueishDetailItem, { SubTab } from './issueish-detail-item';
export interface IssueishDetailItemViewProps {
    workdirContextPool: WorkdirContextPool;
    loginModel: GithubLoginModel;
    initSelectedTab?: SubTab;
}
/** The view for an {@link IssueishDetailItem}. */
export default function IssueishDetailItemView(rawProps: IssueishDetailItemViewProps & {
    item: IssueishDetailItem;
}): import("solid-js").JSX.Element;
