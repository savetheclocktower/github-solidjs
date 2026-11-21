
/**
 * Given type `T`, return a version of `T` where all keys `K` are optional.
 */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
