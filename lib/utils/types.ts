/**
 * Given type `T`, return a version of `T` where all keys `K` are optional.
 */
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/**
 * The type for a ref prop that isn't named `ref`.
 *
 * When a parent writes `<Child ref={el} />` with a plain variable, Solid's
 * compiler turns it into a setter, so `Ref<T>` works for that one prop name.
 * Other prop names get no such conversion: `<Child refOuter={el} />` passes
 * `el`'s current value (usually `undefined`), and nothing is ever written back.
 * So these props must be functions.
 * @example
 *
 * ```ts
 * interface SomeProps {
 *   ref?: Ref<HTMLDivElement>;
 *   refOuter?: RefCallback<HTMLDivElement>;
 * }
 * ```
 */
export type RefCallback<T> = (el: T) => void;
