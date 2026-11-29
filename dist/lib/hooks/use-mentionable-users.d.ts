import { AbstractAuthor } from '../models/author';
import GitHubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
/** Forgets every cached list of mentionable users (for specs). */
export declare function clearMentionableUsersCache(): void;
/**
 * The people who can be picked as co-authors in this repository, minus the
 * committer, no-reply addresses, and anyone in the `excludedUsers` setting,
 * plus anyone added by hand. Sorted for display.
 *
 * As the original's `UserStore` did, these are the mentionable users of the
 * repository's GitHub remotes when there are any (and a token to ask with),
 * and recent commit authors otherwise. Commit authors also stand in while
 * GitHub's answer loads.
 */
export declare function useMentionableUsers(repository: () => Repository, loginModel?: () => GitHubLoginModel | undefined): readonly [import("solid-js").Accessor<AbstractAuthor[]>, {
    readonly addUser: (author: AbstractAuthor) => AbstractAuthor[];
}];
