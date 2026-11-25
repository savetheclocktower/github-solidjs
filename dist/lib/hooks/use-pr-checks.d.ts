import { ResultOf } from '../graphql/index';
import { CHECK_RUN_VIEW_CHECK_RUN } from '../views/check-run-view';
export declare const CHECK_RUNS_ACCUMULATOR_CHECK_SUITE: import("gql.tada").TadaDocumentNode<{
    __typename: "CheckSuite";
    id: string;
    checkRuns: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: {
                id: string;
                status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                name: string;
                title: string | null;
                summary: string | null;
                permalink: string;
                detailsUrl: string | null;
            } | null;
        } | null)[] | null;
    } | null;
}, {}, {
    fragment: "checkRunsAccumulator_checkSuite";
    on: "CheckSuite";
    masked: false;
}>;
/** A check run, as `CheckRunView` renders it. */
export type CheckRun = ResultOf<typeof CHECK_RUN_VIEW_CHECK_RUN>;
export declare function useCheckRuns(suiteId: () => string): {
    runs: import("solid-js").Accessor<{
        name: string;
        status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
        conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
        title: string | null;
        summary: string | null;
        permalink: string;
        detailsUrl: string | null;
    }[]>;
    error: () => Error | null;
    loading: () => boolean;
};
export declare const CHECK_SUITES_ACCUMULATOR_COMMIT: import("gql.tada").TadaDocumentNode<{
    __typename: "Commit";
    id: string;
    checkSuites: {
        pageInfo: {
            hasNextPage: boolean;
            endCursor: string | null;
        };
        edges: ({
            cursor: string;
            node: {
                id: string;
                status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                app: {
                    name: string;
                } | null;
                __typename: "CheckSuite";
                checkRuns: {
                    pageInfo: {
                        hasNextPage: boolean;
                        endCursor: string | null;
                    };
                    edges: ({
                        cursor: string;
                        node: {
                            id: string;
                            status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                            conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                            name: string;
                            title: string | null;
                            summary: string | null;
                            permalink: string;
                            detailsUrl: string | null;
                        } | null;
                    } | null)[] | null;
                } | null;
            } | null;
        } | null)[] | null;
    } | null;
}, {}, {
    fragment: "checkSuitesAccumulator_commit";
    on: "Commit";
    masked: false;
}>;
declare const SUITES_QUERY: import("gql.tada").TadaDocumentNode<{
    node: {
        __typename?: "Query" | undefined;
    } | {
        __typename?: "App" | undefined;
    } | {
        __typename?: "Issue" | undefined;
    } | {
        __typename?: "PullRequest" | undefined;
    } | {
        __typename?: "Bot" | undefined;
    } | {
        __typename?: "CheckRun" | undefined;
    } | {
        __typename?: "ClosedEvent" | undefined;
    } | {
        __typename?: "ConvertToDraftEvent" | undefined;
    } | {
        __typename?: "CrossReferencedEvent" | undefined;
    } | {
        __typename?: "Gist" | undefined;
    } | {
        __typename?: "Mannequin" | undefined;
    } | {
        __typename?: "MergedEvent" | undefined;
    } | {
        __typename?: "Milestone" | undefined;
    } | {
        __typename?: "Organization" | undefined;
    } | {
        __typename?: "PullRequestCommit" | undefined;
    } | {
        __typename?: "ReadyForReviewEvent" | undefined;
    } | {
        __typename?: "Release" | undefined;
    } | {
        __typename?: "Repository" | undefined;
    } | {
        __typename?: "RepositoryTopic" | undefined;
    } | {
        __typename?: "ReviewDismissedEvent" | undefined;
    } | {
        __typename?: "TeamDiscussion" | undefined;
    } | {
        __typename?: "TeamDiscussionComment" | undefined;
    } | {
        __typename?: "User" | undefined;
    } | {
        __typename?: "Workflow" | undefined;
    } | {
        __typename?: "WorkflowRun" | undefined;
    } | {
        __typename?: "WorkflowRunFile" | undefined;
    } | {
        __typename?: "EnterpriseUserAccount" | undefined;
    } | {
        __typename?: "AddedToMergeQueueEvent" | undefined;
    } | {
        __typename?: "AddedToProjectEvent" | undefined;
    } | {
        __typename?: "AssignedEvent" | undefined;
    } | {
        __typename?: "AutoMergeDisabledEvent" | undefined;
    } | {
        __typename?: "AutoMergeEnabledEvent" | undefined;
    } | {
        __typename?: "AutoRebaseEnabledEvent" | undefined;
    } | {
        __typename?: "AutoSquashEnabledEvent" | undefined;
    } | {
        __typename?: "AutomaticBaseChangeFailedEvent" | undefined;
    } | {
        __typename?: "AutomaticBaseChangeSucceededEvent" | undefined;
    } | {
        __typename?: "BaseRefChangedEvent" | undefined;
    } | {
        __typename?: "BaseRefDeletedEvent" | undefined;
    } | {
        __typename?: "BaseRefForcePushedEvent" | undefined;
    } | {
        __typename?: "Blob" | undefined;
    } | {
        __typename?: "BlockedByAddedEvent" | undefined;
    } | {
        __typename?: "BlockedByRemovedEvent" | undefined;
    } | {
        __typename?: "BlockingAddedEvent" | undefined;
    } | {
        __typename?: "BlockingRemovedEvent" | undefined;
    } | {
        __typename?: "BranchProtectionRule" | undefined;
    } | {
        __typename?: "BypassForcePushAllowance" | undefined;
    } | {
        __typename?: "BypassPullRequestAllowance" | undefined;
    } | {
        __typename?: "CWE" | undefined;
    } | {
        __typename?: "CodeOfConduct" | undefined;
    } | {
        __typename?: "CommentDeletedEvent" | undefined;
    } | {
        __typename?: "CommitComment" | undefined;
    } | {
        __typename?: "CommitCommentThread" | undefined;
    } | {
        __typename?: "Comparison" | undefined;
    } | {
        __typename?: "ConnectedEvent" | undefined;
    } | {
        __typename?: "ConvertedNoteToIssueEvent" | undefined;
    } | {
        __typename?: "ConvertedToDiscussionEvent" | undefined;
    } | {
        __typename?: "DemilestonedEvent" | undefined;
    } | {
        __typename?: "DependencyGraphManifest" | undefined;
    } | {
        __typename?: "DeployKey" | undefined;
    } | {
        __typename?: "DeployedEvent" | undefined;
    } | {
        __typename?: "Deployment" | undefined;
    } | {
        __typename?: "DeploymentEnvironmentChangedEvent" | undefined;
    } | {
        __typename?: "DeploymentReview" | undefined;
    } | {
        __typename?: "DeploymentStatus" | undefined;
    } | {
        __typename?: "DisconnectedEvent" | undefined;
    } | {
        __typename?: "Discussion" | undefined;
    } | {
        __typename?: "DiscussionCategory" | undefined;
    } | {
        __typename?: "DiscussionComment" | undefined;
    } | {
        __typename?: "DiscussionPoll" | undefined;
    } | {
        __typename?: "DiscussionPollOption" | undefined;
    } | {
        __typename?: "DraftIssue" | undefined;
    } | {
        __typename?: "Enterprise" | undefined;
    } | {
        __typename?: "EnterpriseAdministratorInvitation" | undefined;
    } | {
        __typename?: "EnterpriseIdentityProvider" | undefined;
    } | {
        __typename?: "EnterpriseMemberInvitation" | undefined;
    } | {
        __typename?: "EnterpriseRepositoryInfo" | undefined;
    } | {
        __typename?: "EnterpriseServerInstallation" | undefined;
    } | {
        __typename?: "EnterpriseServerUserAccount" | undefined;
    } | {
        __typename?: "EnterpriseServerUserAccountEmail" | undefined;
    } | {
        __typename?: "EnterpriseServerUserAccountsUpload" | undefined;
    } | {
        __typename?: "Environment" | undefined;
    } | {
        __typename?: "ExternalIdentity" | undefined;
    } | {
        __typename?: "GistComment" | undefined;
    } | {
        __typename?: "HeadRefDeletedEvent" | undefined;
    } | {
        __typename?: "HeadRefForcePushedEvent" | undefined;
    } | {
        __typename?: "HeadRefRestoredEvent" | undefined;
    } | {
        __typename?: "IpAllowListEntry" | undefined;
    } | {
        __typename?: "IssueComment" | undefined;
    } | {
        __typename?: "IssueType" | undefined;
    } | {
        __typename?: "IssueTypeAddedEvent" | undefined;
    } | {
        __typename?: "IssueTypeChangedEvent" | undefined;
    } | {
        __typename?: "IssueTypeRemovedEvent" | undefined;
    } | {
        __typename?: "Label" | undefined;
    } | {
        __typename?: "LabeledEvent" | undefined;
    } | {
        __typename?: "Language" | undefined;
    } | {
        __typename?: "License" | undefined;
    } | {
        __typename?: "LinkedBranch" | undefined;
    } | {
        __typename?: "LockedEvent" | undefined;
    } | {
        __typename?: "MarkedAsDuplicateEvent" | undefined;
    } | {
        __typename?: "MarketplaceCategory" | undefined;
    } | {
        __typename?: "MarketplaceListing" | undefined;
    } | {
        __typename?: "MemberFeatureRequestNotification" | undefined;
    } | {
        __typename?: "MembersCanDeleteReposClearAuditEntry" | undefined;
    } | {
        __typename?: "MembersCanDeleteReposDisableAuditEntry" | undefined;
    } | {
        __typename?: "MembersCanDeleteReposEnableAuditEntry" | undefined;
    } | {
        __typename?: "MentionedEvent" | undefined;
    } | {
        __typename?: "MergeQueue" | undefined;
    } | {
        __typename?: "MergeQueueEntry" | undefined;
    } | {
        __typename?: "MigrationSource" | undefined;
    } | {
        __typename?: "MilestonedEvent" | undefined;
    } | {
        __typename?: "MovedColumnsInProjectEvent" | undefined;
    } | {
        __typename?: "OIDCProvider" | undefined;
    } | {
        __typename?: "OauthApplicationCreateAuditEntry" | undefined;
    } | {
        __typename?: "OrgAddBillingManagerAuditEntry" | undefined;
    } | {
        __typename?: "OrgAddMemberAuditEntry" | undefined;
    } | {
        __typename?: "OrgBlockUserAuditEntry" | undefined;
    } | {
        __typename?: "OrgConfigDisableCollaboratorsOnlyAuditEntry" | undefined;
    } | {
        __typename?: "OrgConfigEnableCollaboratorsOnlyAuditEntry" | undefined;
    } | {
        __typename?: "OrgCreateAuditEntry" | undefined;
    } | {
        __typename?: "OrgDisableOauthAppRestrictionsAuditEntry" | undefined;
    } | {
        __typename?: "OrgDisableSamlAuditEntry" | undefined;
    } | {
        __typename?: "OrgDisableTwoFactorRequirementAuditEntry" | undefined;
    } | {
        __typename?: "OrgEnableOauthAppRestrictionsAuditEntry" | undefined;
    } | {
        __typename?: "OrgEnableSamlAuditEntry" | undefined;
    } | {
        __typename?: "OrgEnableTwoFactorRequirementAuditEntry" | undefined;
    } | {
        __typename?: "OrgInviteMemberAuditEntry" | undefined;
    } | {
        __typename?: "OrgInviteToBusinessAuditEntry" | undefined;
    } | {
        __typename?: "OrgOauthAppAccessApprovedAuditEntry" | undefined;
    } | {
        __typename?: "OrgOauthAppAccessBlockedAuditEntry" | undefined;
    } | {
        __typename?: "OrgOauthAppAccessDeniedAuditEntry" | undefined;
    } | {
        __typename?: "OrgOauthAppAccessRequestedAuditEntry" | undefined;
    } | {
        __typename?: "OrgOauthAppAccessUnblockedAuditEntry" | undefined;
    } | {
        __typename?: "OrgRemoveBillingManagerAuditEntry" | undefined;
    } | {
        __typename?: "OrgRemoveMemberAuditEntry" | undefined;
    } | {
        __typename?: "OrgRemoveOutsideCollaboratorAuditEntry" | undefined;
    } | {
        __typename?: "OrgRestoreMemberAuditEntry" | undefined;
    } | {
        __typename?: "OrgUnblockUserAuditEntry" | undefined;
    } | {
        __typename?: "OrgUpdateDefaultRepositoryPermissionAuditEntry" | undefined;
    } | {
        __typename?: "OrgUpdateMemberAuditEntry" | undefined;
    } | {
        __typename?: "OrgUpdateMemberRepositoryCreationPermissionAuditEntry" | undefined;
    } | {
        __typename?: "OrgUpdateMemberRepositoryInvitationPermissionAuditEntry" | undefined;
    } | {
        __typename?: "OrganizationIdentityProvider" | undefined;
    } | {
        __typename?: "OrganizationInvitation" | undefined;
    } | {
        __typename?: "OrganizationMigration" | undefined;
    } | {
        __typename?: "Package" | undefined;
    } | {
        __typename?: "PackageFile" | undefined;
    } | {
        __typename?: "PackageTag" | undefined;
    } | {
        __typename?: "PackageVersion" | undefined;
    } | {
        __typename?: "ParentIssueAddedEvent" | undefined;
    } | {
        __typename?: "ParentIssueRemovedEvent" | undefined;
    } | {
        __typename?: "PinnedDiscussion" | undefined;
    } | {
        __typename?: "PinnedEnvironment" | undefined;
    } | {
        __typename?: "PinnedEvent" | undefined;
    } | {
        __typename?: "PinnedIssue" | undefined;
    } | {
        __typename?: "PrivateRepositoryForkingDisableAuditEntry" | undefined;
    } | {
        __typename?: "PrivateRepositoryForkingEnableAuditEntry" | undefined;
    } | {
        __typename?: "Project" | undefined;
    } | {
        __typename?: "ProjectCard" | undefined;
    } | {
        __typename?: "ProjectColumn" | undefined;
    } | {
        __typename?: "ProjectV2" | undefined;
    } | {
        __typename?: "ProjectV2Field" | undefined;
    } | {
        __typename?: "ProjectV2Item" | undefined;
    } | {
        __typename?: "ProjectV2ItemFieldDateValue" | undefined;
    } | {
        __typename?: "ProjectV2ItemFieldIterationValue" | undefined;
    } | {
        __typename?: "ProjectV2ItemFieldNumberValue" | undefined;
    } | {
        __typename?: "ProjectV2ItemFieldSingleSelectValue" | undefined;
    } | {
        __typename?: "ProjectV2ItemFieldTextValue" | undefined;
    } | {
        __typename?: "ProjectV2IterationField" | undefined;
    } | {
        __typename?: "ProjectV2SingleSelectField" | undefined;
    } | {
        __typename?: "ProjectV2StatusUpdate" | undefined;
    } | {
        __typename?: "ProjectV2View" | undefined;
    } | {
        __typename?: "ProjectV2Workflow" | undefined;
    } | {
        __typename?: "PublicKey" | undefined;
    } | {
        __typename?: "PullRequestCommitCommentThread" | undefined;
    } | {
        __typename?: "PullRequestReview" | undefined;
    } | {
        __typename?: "PullRequestReviewComment" | undefined;
    } | {
        __typename?: "PullRequestReviewThread" | undefined;
    } | {
        __typename?: "PullRequestThread" | undefined;
    } | {
        __typename?: "Push" | undefined;
    } | {
        __typename?: "PushAllowance" | undefined;
    } | {
        __typename?: "Reaction" | undefined;
    } | {
        __typename?: "Ref" | undefined;
    } | {
        __typename?: "ReferencedEvent" | undefined;
    } | {
        __typename?: "ReleaseAsset" | undefined;
    } | {
        __typename?: "RemovedFromMergeQueueEvent" | undefined;
    } | {
        __typename?: "RemovedFromProjectEvent" | undefined;
    } | {
        __typename?: "RenamedTitleEvent" | undefined;
    } | {
        __typename?: "ReopenedEvent" | undefined;
    } | {
        __typename?: "RepoAccessAuditEntry" | undefined;
    } | {
        __typename?: "RepoAddMemberAuditEntry" | undefined;
    } | {
        __typename?: "RepoAddTopicAuditEntry" | undefined;
    } | {
        __typename?: "RepoArchivedAuditEntry" | undefined;
    } | {
        __typename?: "RepoChangeMergeSettingAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigDisableAnonymousGitAccessAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigDisableCollaboratorsOnlyAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigDisableContributorsOnlyAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigDisableSockpuppetDisallowedAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigEnableAnonymousGitAccessAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigEnableCollaboratorsOnlyAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigEnableContributorsOnlyAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigEnableSockpuppetDisallowedAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigLockAnonymousGitAccessAuditEntry" | undefined;
    } | {
        __typename?: "RepoConfigUnlockAnonymousGitAccessAuditEntry" | undefined;
    } | {
        __typename?: "RepoCreateAuditEntry" | undefined;
    } | {
        __typename?: "RepoDestroyAuditEntry" | undefined;
    } | {
        __typename?: "RepoRemoveMemberAuditEntry" | undefined;
    } | {
        __typename?: "RepoRemoveTopicAuditEntry" | undefined;
    } | {
        __typename?: "RepositoryInvitation" | undefined;
    } | {
        __typename?: "RepositoryMigration" | undefined;
    } | {
        __typename?: "RepositoryRule" | undefined;
    } | {
        __typename?: "RepositoryRuleset" | undefined;
    } | {
        __typename?: "RepositoryRulesetBypassActor" | undefined;
    } | {
        __typename?: "RepositoryVisibilityChangeDisableAuditEntry" | undefined;
    } | {
        __typename?: "RepositoryVisibilityChangeEnableAuditEntry" | undefined;
    } | {
        __typename?: "RepositoryVulnerabilityAlert" | undefined;
    } | {
        __typename?: "ReviewDismissalAllowance" | undefined;
    } | {
        __typename?: "ReviewRequest" | undefined;
    } | {
        __typename?: "ReviewRequestRemovedEvent" | undefined;
    } | {
        __typename?: "ReviewRequestedEvent" | undefined;
    } | {
        __typename?: "SavedReply" | undefined;
    } | {
        __typename?: "SecurityAdvisory" | undefined;
    } | {
        __typename?: "SponsorsActivity" | undefined;
    } | {
        __typename?: "SponsorsListing" | undefined;
    } | {
        __typename?: "SponsorsListingFeaturedItem" | undefined;
    } | {
        __typename?: "SponsorsTier" | undefined;
    } | {
        __typename?: "Sponsorship" | undefined;
    } | {
        __typename?: "SponsorshipNewsletter" | undefined;
    } | {
        __typename?: "Status" | undefined;
    } | {
        __typename?: "StatusCheckRollup" | undefined;
    } | {
        __typename?: "StatusContext" | undefined;
    } | {
        __typename?: "SubIssueAddedEvent" | undefined;
    } | {
        __typename?: "SubIssueRemovedEvent" | undefined;
    } | {
        __typename?: "SubscribedEvent" | undefined;
    } | {
        __typename?: "Tag" | undefined;
    } | {
        __typename?: "Team" | undefined;
    } | {
        __typename?: "TeamAddMemberAuditEntry" | undefined;
    } | {
        __typename?: "TeamAddRepositoryAuditEntry" | undefined;
    } | {
        __typename?: "TeamChangeParentTeamAuditEntry" | undefined;
    } | {
        __typename?: "TeamRemoveMemberAuditEntry" | undefined;
    } | {
        __typename?: "TeamRemoveRepositoryAuditEntry" | undefined;
    } | {
        __typename?: "Topic" | undefined;
    } | {
        __typename?: "TransferredEvent" | undefined;
    } | {
        __typename?: "Tree" | undefined;
    } | {
        __typename?: "UnassignedEvent" | undefined;
    } | {
        __typename?: "UnlabeledEvent" | undefined;
    } | {
        __typename?: "UnlockedEvent" | undefined;
    } | {
        __typename?: "UnmarkedAsDuplicateEvent" | undefined;
    } | {
        __typename?: "UnpinnedEvent" | undefined;
    } | {
        __typename?: "UnsubscribedEvent" | undefined;
    } | {
        __typename?: "UserBlockedEvent" | undefined;
    } | {
        __typename?: "UserContentEdit" | undefined;
    } | {
        __typename?: "UserList" | undefined;
    } | {
        __typename?: "UserNamespaceRepository" | undefined;
    } | {
        __typename?: "UserStatus" | undefined;
    } | {
        __typename?: "VerifiableDomain" | undefined;
    } | {
        __typename?: "CheckSuite" | undefined;
    } | {
        __typename: "Commit";
        id: string;
        checkSuites: {
            pageInfo: {
                hasNextPage: boolean;
                endCursor: string | null;
            };
            edges: ({
                cursor: string;
                node: {
                    id: string;
                    status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                    conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                    app: {
                        name: string;
                    } | null;
                    __typename: "CheckSuite";
                    checkRuns: {
                        pageInfo: {
                            hasNextPage: boolean;
                            endCursor: string | null;
                        };
                        edges: ({
                            cursor: string;
                            node: {
                                id: string;
                                status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                                conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                                name: string;
                                title: string | null;
                                summary: string | null;
                                permalink: string;
                                detailsUrl: string | null;
                            } | null;
                        } | null)[] | null;
                    } | null;
                } | null;
            } | null)[] | null;
        } | null;
    } | null;
}, {
    checkRunCursor?: string | null | undefined;
    checkRunCount: number;
    checkSuiteCursor?: string | null | undefined;
    checkSuiteCount: number;
    id: string;
}, void>;
type SuitesQueryResult = ResultOf<typeof SUITES_QUERY>;
/** A check suite, as this hook fetches it. */
export type CheckSuite = NonNullable<NonNullable<NonNullable<ReturnType<typeof suitesOf>>['edges']>[number]>['node'] & {};
declare function suitesOf(page: SuitesQueryResult): {
    pageInfo: {
        hasNextPage: boolean;
        endCursor: string | null;
    };
    edges: ({
        cursor: string;
        node: {
            id: string;
            status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
            conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
            app: {
                name: string;
            } | null;
            __typename: "CheckSuite";
            checkRuns: {
                pageInfo: {
                    hasNextPage: boolean;
                    endCursor: string | null;
                };
                edges: ({
                    cursor: string;
                    node: {
                        id: string;
                        status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                        conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                        name: string;
                        title: string | null;
                        summary: string | null;
                        permalink: string;
                        detailsUrl: string | null;
                    } | null;
                } | null)[] | null;
            } | null;
        } | null;
    } | null)[] | null;
} | null;
/** Every check suite on a commit, paged in until there are no more. */
export declare function useCheckSuites(commitId: () => string): {
    suites: import("solid-js").Accessor<{
        id: string;
        status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
        conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
        app: {
            name: string;
        } | null;
        __typename: "CheckSuite";
        checkRuns: {
            pageInfo: {
                hasNextPage: boolean;
                endCursor: string | null;
            };
            edges: ({
                cursor: string;
                node: {
                    id: string;
                    status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                    conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                    name: string;
                    title: string | null;
                    summary: string | null;
                    permalink: string;
                    detailsUrl: string | null;
                } | null;
            } | null)[] | null;
        } | null;
    }[]>;
    error: () => Error | null;
    loading: () => boolean;
};
/**
 * A commit's check suites, each with all of its check runs. Each suite gets
 * its own runs query, created and disposed as suites come and go.
 */
export declare function useCheckSuitesWithRuns(commitId: () => string): {
    suites: import("solid-js").Accessor<{
        id: string;
        status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
        conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
        app: {
            name: string;
        } | null;
        __typename: "CheckSuite";
        checkRuns: {
            pageInfo: {
                hasNextPage: boolean;
                endCursor: string | null;
            };
            edges: ({
                cursor: string;
                node: {
                    id: string;
                    status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                    conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                    name: string;
                    title: string | null;
                    summary: string | null;
                    permalink: string;
                    detailsUrl: string | null;
                } | null;
            } | null)[] | null;
        } | null;
    }[]>;
    runsBySuite: import("solid-js").Accessor<Map<{
        id: string;
        status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
        conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
        app: {
            name: string;
        } | null;
        __typename: "CheckSuite";
        checkRuns: {
            pageInfo: {
                hasNextPage: boolean;
                endCursor: string | null;
            };
            edges: ({
                cursor: string;
                node: {
                    id: string;
                    status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
                    conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
                    name: string;
                    title: string | null;
                    summary: string | null;
                    permalink: string;
                    detailsUrl: string | null;
                } | null;
            } | null)[] | null;
        } | null;
    }, {
        name: string;
        status: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "QUEUED" | "REQUESTED" | "WAITING";
        conclusion: "ACTION_REQUIRED" | "CANCELLED" | "FAILURE" | "NEUTRAL" | "SKIPPED" | "STALE" | "STARTUP_FAILURE" | "SUCCESS" | "TIMED_OUT" | null;
        title: string | null;
        summary: string | null;
        permalink: string;
        detailsUrl: string | null;
    }[]>>;
    errors: import("solid-js").Accessor<Error[]>;
    loading: () => boolean;
    refetch: () => void;
};
export {};
