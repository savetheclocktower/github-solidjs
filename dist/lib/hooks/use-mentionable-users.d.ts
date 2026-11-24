import { AbstractAuthor } from '../models/author';
import Repository from '../models/repository';
/**
 * The people who can be picked as co-authors in this repository: recent commit
 * authors, plus anyone added by hand, minus the committer, no-reply
 * addresses, and anyone in the `excludedUsers` setting. Sorted for display.
 *
 * TODO: When the GitHub API path is implemented, prefer the repository's
 * mentionable users (via a query keyed on its GitHub remotes) and fall back to
 * git log authors when it yields none, as the original `UserStore` did.
 */
export declare function useMentionableUsers(repository: () => Repository): readonly [import("solid-js").Accessor<AbstractAuthor[]>, {
    readonly addUser: (author: AbstractAuthor) => AbstractAuthor[];
}];
