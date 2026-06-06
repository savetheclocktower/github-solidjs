declare module 'underscore-plus' {
  // Currently the only piece of `underscore-plus` this package uses! Too much
  // of a headache to spin this out into its own module.
  export function humanizeKeystroke(
    keystroke: string,
    platform?: NodeJS.Platform
  ): string;
}
