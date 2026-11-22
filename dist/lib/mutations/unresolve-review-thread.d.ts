import { Accessor } from 'solid-js';
export default function useUnresolvePrReviewThreadMutation(prId: Accessor<string>): import("@tanstack/solid-query").UseMutationResult<{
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
    threadId: string;
    clientMutationId?: string | null | undefined;
}, unknown>;
