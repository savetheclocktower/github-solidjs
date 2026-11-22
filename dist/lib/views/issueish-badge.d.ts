import { PullRequestState } from '@octokit/graphql-schema';
import { JSX } from 'solid-js/jsx-runtime';
export type BadgeType = 'Issue' | 'PullRequest' | 'Unknown';
export type BadgeState = PullRequestState | 'UNKNOWN';
interface IssueishBadgeOwnProps {
    type: BadgeType;
    state: BadgeState;
}
type IssueishBadgeProps = IssueishBadgeOwnProps & JSX.HTMLAttributes<HTMLSpanElement>;
export default function IssueishBadge(props: IssueishBadgeProps): JSX.Element;
export {};
