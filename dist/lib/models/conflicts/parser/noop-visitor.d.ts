import { AbstractVisitor } from "../conflict";
import { Position } from "../position";
/**
 * Conflict parser visitor that ignores all events.
 */
export declare class NoopVisitor implements AbstractVisitor {
    visitOurSide(_position: Position, _bannerRow: number, _textRowStart: number, _textRowEnd: number): void;
    visitBaseSide(_bannerRow: number, _textRowStart: number, _textRowEnd: number): void;
    visitSeparator(_sepRowStart: number): void;
    visitTheirSide(_position: Position, _bannerRow: number, _textRowStart: number, _textRowEnd: number): void;
}
