/** Make all properties of object `T` nullable. */
export type Nullable<T extends object> = {
  [K in keyof T]: T[K] | null;
};

/** Filter out all `null` values from the members of an array. */
export type NonNullableList<T> = T extends Array<infer U>
  ? Array<NonNullable<U>>
  : never;

/** Expand object types one level deep. */
export type Expand<T> = T extends infer O ? { [K in keyof O]: O[K] } : never;

/** Expand object types recursively. */
export type ExpandRecursively<T> = T extends object
  ? T extends infer O
    ? { [K in keyof O]: ExpandRecursively<O[K]> }
    : never
  : T;

export type ItemOf<T> = T extends Array<infer U> ? U : never;
