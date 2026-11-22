import { CommentAuthorAssociation } from '@octokit/graphql-schema';
import { JSX } from 'solid-js/jsx-runtime';
import { RCAReviewComment } from '../accumulators/review-threads-accumulator';
import { ActionMethods } from '../types/action-methods';
interface ReviewCommentViewProps {
    comment: RCAReviewComment;
    isPosting: boolean;
    renderEditedLink(entity: {
        lastEditedAt?: string | null;
        url: string;
    }): JSX.Element;
    renderAuthorAssociation(entity: {
        authorAssociation: CommentAuthorAssociation;
    }): JSX.Element;
    openIssueish(owner: string, repo: string, number: number): Promise<object>;
    openIssueishLinkInNewTab: ActionMethods['openIssueishLinkInNewTab'];
    updateComment(commentId: string, commentBody: string): Promise<void>;
}
export default function ReviewCommentView(props: ReviewCommentViewProps): JSX.Element;
export {};
