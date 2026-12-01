import { Accessor } from 'solid-js';
export default function useUnresolvePrReviewThreadMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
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
}, Error, import("../types/graphql-cache").$tadaInput_06b7e5e50caf34af_UnresolveReviewThreadInput, unknown>;
