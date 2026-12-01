import { Accessor } from 'solid-js';
export default function useResolvePrReviewThreadMutation(prId: Accessor<string>): import("@tanstack/solid-query").CreateMutationResult<{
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
}, Error, import("../types/graphql-cache").$tadaInput_d797fd600a848e8a_ResolveReviewThreadInput, unknown>;
