export default class IDGenerator {
    static nextID: number;
    /** @returns {IDGenerator} */
    static fromOpts(opts?: {}): IDGenerator;
    generate(prefix?: string): string;
    /** @returns {Record<symbol, IDGenerator>} */
    embed(): Record<symbol, IDGenerator>;
}
