import { CommitDetailControllerProps } from '../controllers/commit-detail-controller';
type CommitDetailViewProps = CommitDetailControllerProps & {
    messageCollapsible: boolean;
    messageOpen: boolean;
    toggleMessage(): void;
};
export default function CommitDetailView(props: CommitDetailViewProps): import("solid-js").JSX.Element;
export {};
