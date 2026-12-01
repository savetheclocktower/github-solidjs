export function createCrossReferencedEventResult(opts: any): {
    id: any;
    referencedAt: any;
    isCrossRepository: any;
    actor: {
        avatarUrl: any;
        login: any;
    } | null;
    source: {
        __typename: string;
        number: any;
        title: any;
        url: any;
        issueState: any;
        prState: any;
        repository: {
            isPrivate: any;
            owner: {
                login: any;
            };
            name: any;
        };
    };
};
