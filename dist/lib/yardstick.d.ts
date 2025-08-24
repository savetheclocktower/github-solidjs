declare const Yardstick: {
    save(): Promise<void>;
    begin(seriesName: string): void;
    mark(seriesName: string, eventName: string): void;
    finish(seriesName: string): void;
    flush(): Promise<void>;
};
export default Yardstick;
