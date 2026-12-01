export function createCommitComment(opts?: {}): {
    id: any;
    author: null;
    commit: {
        oid: string;
    };
    bodyHTML: string;
    createdAt: string;
    path: null;
};
export function createCommitCommentThread(opts?: {}): {
    id: any;
    commit: {
        oid: string;
    };
    comments: {
        edges: {
            node: {
                id: any;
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
