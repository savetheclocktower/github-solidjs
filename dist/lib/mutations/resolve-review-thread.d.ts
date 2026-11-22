import { Accessor } from 'solid-js';
export default function useResolvePrReviewThreadMutation(prId: Accessor<string>): import("@tanstack/solid-query").UseMutationResult<{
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
    threadId: string;
    clientMutationId?: string | null | undefined;
}, unknown>;
