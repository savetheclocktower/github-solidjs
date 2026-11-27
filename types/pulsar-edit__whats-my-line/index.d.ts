type DiffInput = string | import('what-the-diff').Diff;

/**
 * `whats-my-line` solves a problem that Pulsar encounters when trying to
 * render PR review comments in an editor gutter: the comments themselves are
 * placed on various rows (and row ranges) of a _diff_, but we need to place
 * them on various rows of a _buffer_.
 *
 * This module contains two utility methods to help translate between diff row
 * numbering and buffer numbering.
 */
declare module '@pulsar-edit/whats-my-line' {
  type TranslatedLineSpec = {
    newPosition: number;
    invalidated: boolean;
  };

  /**
   * Given a list of lines in a diff that correspond to GitHub comments, return
   * a map that lists each such line's new buffer line location when diffs are
   * applied.
   *
   * See the README for usage examples.
   *
   * @see https://github.com/pulsar-edit/whats-my-line
   *
   * @param lines An iterable of row numbers (`Array` or `Set` will usually
   *   suffice) using the numbering scheme of the diff itself. For example:
   *   `[1, 4, 5]` would identify the first, fourth, and fifth rows of the
   *   diff.
   * @param diffInput The raw string diff, or output from `what-the-diff`.
   * @returns A map where the keys are diff row numbers and the values are
   *   objects that identify (a) a buffer row position and (b) whether the line
   *   is invalidated.
   */
  export function translateLinesGivenDiff(
    lines: Iterable<number>,
    diffInput: DiffInput
  ): Map<number, TranslatedLineSpec>;

  /**
   * Given a list of lines in a diff that correspond to GitHub comments, return
   * their respecive buffer rows.
   * @param lines An iterable of row numbers (`Array` or `Set` will usually
   *   suffice) using the numbering scheme of the diff itself. For example:
   *   `[1, 4, 5]` would identify the first, fourth, and fifth rows of the
   *   diff.
   * @param diffInput The raw string diff, or output from `what-the-diff`.
   * @returns A map where the keys are diff row numbers and the values are
   *   buffer row numbers.
   */
  export function diffPositionToFilePosition(
    positions: Iterable<number>,
    diffInput: DiffInput
  ): Map<number, number>;
}
