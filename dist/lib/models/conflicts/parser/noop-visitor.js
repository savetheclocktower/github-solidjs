'use strict';

/**
 * Conflict parser visitor that ignores all events.
 */
class NoopVisitor {
  visitOurSide(_position, _bannerRow, _textRowStart, _textRowEnd) {}
  visitBaseSide(_bannerRow, _textRowStart, _textRowEnd) {}
  visitSeparator(_sepRowStart) {}
  visitTheirSide(_position, _bannerRow, _textRowStart, _textRowEnd) {}
}

exports.NoopVisitor = NoopVisitor;
