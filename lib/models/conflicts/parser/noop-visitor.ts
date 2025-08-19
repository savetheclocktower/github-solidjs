import { AbstractVisitor } from "../conflict";
import { Position } from "../position";

/**
 * Conflict parser visitor that ignores all events.
 */
export class NoopVisitor implements AbstractVisitor {
  visitOurSide(
    _position: Position,
    _bannerRow: number,
    _textRowStart: number,
    _textRowEnd: number
  ) {}

  visitBaseSide(
    _bannerRow: number,
    _textRowStart: number,
    _textRowEnd: number
  ) {}

  visitSeparator(_sepRowStart: number) {}

  visitTheirSide(
    _position: Position,
    _bannerRow: number,
    _textRowStart: number,
    _textRowEnd: number
  ) {}
}
