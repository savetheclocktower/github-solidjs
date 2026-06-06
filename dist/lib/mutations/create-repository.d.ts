export default function useCreateRepositoryMutation(): Promise<import("@tanstack/solid-query").UseMutationResult<{
    createRepository: {
        repository: {
            sshUrl: unknown;
            url: string;
        } | null;
    } | null;
}, Error, {
    input: {
        visibility: "INTERNAL" | "PRIVATE" | "PUBLIC";
        template?: boolean | null | undefined;
        teamId?: string | null | undefined;
        ownerId?: string | null | undefined;
        name: string;
        homepageUrl?: string | null | undefined;
        hasWikiEnabled?: boolean | null | undefined;
        hasIssuesEnabled?: boolean | null | undefined;
        description?: string | null | undefined;
        clientMutationId?: string | null | undefined;
    };
}, unknown>>;
