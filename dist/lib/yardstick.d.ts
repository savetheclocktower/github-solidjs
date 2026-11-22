declare const Yardstick: {
    save(): Promise<void>;
    begin(seriesName: string): void;
    mark(seriesName: string[] | string, eventName: string): void;
    finish(seriesName: string | string[]): void;
    flush(): Promise<void>;
};
export default Yardstick;
