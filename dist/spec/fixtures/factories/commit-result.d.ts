export function createCommitResult(opts?: {}): {
    author: {
        name: string;
        avatarUrl: string;
        user: {
            login: string;
        } | null;
    };
    committer: {
        name: any;
        avatarUrl: any;
        user: {
            login: any;
        } | null;
    };
    authoredByCommitter: boolean;
    oid: string;
    message: string;
    messageHeadlineHTML: string;
};
