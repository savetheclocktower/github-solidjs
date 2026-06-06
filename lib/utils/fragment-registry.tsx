export class FragmentRegistry {
  private included = new Set<string>();

  include(fragmentName: string, fragmentDef: string): string {
    if (this.included.has(fragmentName)) {
      return ''; // Already included
    }
    this.included.add(fragmentName);
    return fragmentDef;
  }

  reset() {
    this.included.clear();
  }
}
