import { JSX } from 'solid-js/jsx-runtime';
import { GraphQLEnum } from '../graphql/index';
type PullRequestState = GraphQLEnum<'PullRequestState'>;
export type BadgeType = 'Issue' | 'PullRequest' | 'Unknown';
export type BadgeState = PullRequestState | 'UNKNOWN';
interface IssueishBadgeOwnProps {
    type: BadgeType;
    state: BadgeState;
}
type IssueishBadgeProps = IssueishBadgeOwnProps & JSX.HTMLAttributes<HTMLSpanElement>;
export default function IssueishBadge(props: IssueishBadgeProps): JSX.Element;
export {};
