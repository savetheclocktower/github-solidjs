export default function useUnresolvePrReviewThreadMutation(): import("@tanstack/solid-query").UseMutationResult<{
    unresolveReviewThread: {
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
