declare module 'compare-sets' {
  /**
   * Compares two sets and returns the differences between them
   * @param oldSet - The original set to compare from
   * @param newSet - The new set to compare to
   * @returns An object containing the added, retained, and removed items
   */
  function compareSets<T>(
    oldSet: Set<T>,
    newSet: Set<T>
  ): {
    added: Set<T>;
    retained: Set<T>;
    removed: Set<T>;
  };

  export = compareSets;
}
