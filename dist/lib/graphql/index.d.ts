import { initGraphQLTada } from 'gql.tada';
import type { introspection, introspection_types } from '../types/graphql-env.d.ts';
export declare const graphql: initGraphQLTada<{
    disableMasking: true;
    introspection: introspection;
    scalars: {
        Base64String: string;
        BigInt: string;
        Date: string;
        DateTime: string;
        GitObjectID: string;
        GitRefname: string;
        GitSSHRemote: string;
        GitTimestamp: string;
        HTML: string;
        PreciseDateTime: string;
        URI: string;
        X509Certificate: string;
    };
}>;
export type { FragmentOf, ResultOf, VariablesOf } from 'gql.tada';
export { readFragment } from 'gql.tada';
/**
 * The values of an enum in GitHub's GraphQL schema, as a union of string
 * literals:
 *
 *   type ReactionContent = GraphQLEnum<'ReactionContent'>;
 *   // → 'CONFUSED' | 'EYES' | 'HEART' | …
 *
 * Read from the same introspection that `graphql()` checks documents against,
 * so it can't drift from the schema. Misspelled or non-enum names are a type
 * error.
 */
export type GraphQLEnum<Name extends keyof introspection_types> = introspection_types[Name] extends {
    enumValues: infer Values;
} ? Values : never;
