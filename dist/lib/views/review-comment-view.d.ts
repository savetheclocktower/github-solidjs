import { JSX } from 'solid-js/jsx-runtime';
import { RCAReviewComment } from '../accumulators/review-threads-accumulator';
import { GraphQLEnum } from '../graphql/index';
import { ActionMethods } from '../types/action-methods';
type CommentAuthorAssociation = GraphQLEnum<'CommentAuthorAssociation'>;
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
    deleteComment(commentId: string): Promise<void>;
    updateComment(commentId: string, commentBody: string): Promise<void>;
}
export default function ReviewCommentView(props: ReviewCommentViewProps): JSX.Element;
export {};
