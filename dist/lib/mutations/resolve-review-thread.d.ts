export default function useResolvePrReviewThreadMutation(): import("@tanstack/solid-query").UseMutationResult<{
    resolveReviewThread: {
        thread: {
            id: string;
            isResolved: boolean;
            viewerCanResolve: boolean;
            viewerCanUnresolve: boolean;
            resolvedBy: {
                id: string;
                login: string;
            } | null;
        } | null;
    } | null;
}, Error, {
    input: {
        threadId: string;
        clientMutationId?: string | null | undefined;
    };
}, unknown>;
