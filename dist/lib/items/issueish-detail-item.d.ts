interface IssueishDetailItemViewProps {
}
declare function IssueishDetailItemView(_props: IssueishDetailItemViewProps): null;
export default class IssueishDetailItem {
    static URI_PATTERN: string;
    static buildURI({ host, owner, repo, number, workdir }: {
        host: string;
        owner: string;
        repo: string;
        number: number;
        workdir?: string;
    }): string;
    static View: typeof IssueishDetailItemView;
}
export {};
