import { Emitter } from 'event-kit';

export default class ResolutionProgress {
  emitter = new Emitter();
  markerCountByPath = new Map<string, number>();

  didUpdate() {
    this.emitter.emit('did-update');
  }

  onDidUpdate(cb: () => unknown) {
    return this.emitter.on('did-update', cb);
  }

  reportMarkerCount(filePath: string, count: number) {
    const previous = this.markerCountByPath.get(filePath);
    this.markerCountByPath.set(filePath, count);
    if (count !== previous) {
      this.didUpdate();
    }
  }

  getRemaining(filePath: string) {
    return this.markerCountByPath.get(filePath);
  }

  isEmpty() {
    return this.markerCountByPath.size === 0;
  }
}
