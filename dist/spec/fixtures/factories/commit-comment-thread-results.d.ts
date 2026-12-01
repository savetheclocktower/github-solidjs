export function createCommitComment(opts?: {}): {
    id: string;
    author: null;
    commit: {
        oid: string;
    };
    bodyHTML: string;
    createdAt: string;
    path: null;
};
export function createCommitCommentThread(opts?: {}): {
    id: string;
    commit: {
        oid: string;
    };
    comments: {
        edges: {
            node: {
                id: string;
                author: null;
                commit: {
                    oid: string;
                };
                bodyHTML: string;
                createdAt: string;
                path: null;
            };
        }[];
    };
};
