import { AbstractVisitor } from '../conflict';
import { Position } from '../position';
import { AbstractAdapter } from './adapter';
type ParserStep = (parser: ConflictParser) => boolean;
type VisitMethodName = 'visitTheirSide' | 'visitOurSide';
export declare class Result {
    steps: ParserStep[];
    constructor(remainingSteps: ParserStep[]);
    wasSuccessful(): boolean;
}
export declare class ConflictParser {
    adapter: AbstractAdapter;
    visitor: AbstractVisitor;
    isRebase: boolean;
    lastBoundary: string | null;
    steps: ParserStep[];
    constructor(adapter: AbstractAdapter, visitor: AbstractVisitor, isRebase: boolean);
    continueFrom(result: Result): Result;
    parse(): Result;
    visitHeaderSide(position: Position, visitMethod: VisitMethodName): boolean;
    visitBaseAndSeparator(): boolean;
    visitBaseSide(): boolean;
    visitSeparator(): boolean;
    visitFooterSide(position: Position, visitMethod: VisitMethodName): boolean;
    isAtBoundary(boundaryKinds?: string): string | null;
    advanceToBoundary(boundaryKinds?: string): string | null;
}
export {};
