export default Yardstick;
declare namespace Yardstick {
    function save(): Promise<void>;
    function begin(seriesName: any): void;
    function mark(seriesName: any, eventName: any): void;
    function finish(seriesName: any): void;
    function flush(): Promise<void>;
}
