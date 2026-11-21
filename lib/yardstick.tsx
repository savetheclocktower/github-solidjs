import { configKey } from './package-config';
import * as fs from 'fs-extra';
import * as path from 'path';

/**
 * The maximum number of marks within a single `DurationSet`. A `DurationSet`
 * will be automatically finished if this many marks are recorded.
 */
const MAXIMUM_MARKS = 100;

/**
 * Flush all non-active `DurationSet`s to disk each time that this many marks
 * have accumulated.
 */
const PERSIST_INTERVAL = 1000;

type Mark = { eventName: string; duration: number };

/**
 * A sequence of durations measured from a fixed beginning point.
 */
class DurationSet {
  marks: Mark[] = [];
  markCount: number = 0;

  name: string;
  startTimestamp: number;

  constructor(name: string) {
    this.name = name;
    this.startTimestamp = performance.now();

    if (atom.config.get(configKey('performanceToConsole'))) {
      // eslint-disable-next-line no-console
      console.log(
        '%cbegin %c%s:begin',
        'font-weight: bold',
        'font-weight: normal; font-style: italic; color: blue',
        this.name
      );
    }

    if (atom.config.get(configKey('performanceToProfile'))) {
      // eslint-disable-next-line no-console
      console.profile(this.name);
    }
  }

  mark(eventName: string) {
    const duration = performance.now() - this.startTimestamp;

    if (atom.config.get(configKey('performanceToConsole'))) {
      // eslint-disable-next-line no-console
      console.log(
        '%cmark %c%s:%s %c%dms',
        'font-weight: bold',
        'font-weight: normal; font-style: italic; color: blue',
        this.name,
        eventName,
        'font-style: normal; color: black',
        duration
      );
    }

    if (atom.config.get(configKey('performanceToDirectory')) !== '') {
      this.marks.push({ eventName, duration });
    }

    this.markCount++;
    if (this.markCount >= MAXIMUM_MARKS) {
      this.finish();
    }
  }

  finish() {
    this.mark('finish');

    if (atom.config.get(configKey('performanceToProfile'))) {
      // eslint-disable-next-line no-console
      console.profileEnd(this.name);
    }
  }

  serialize() {
    return {
      name: this.name,
      markers: this.marks
    };
  }

  getCount() {
    return this.marks.length;
  }
}

let totalMarkCount = 0;
let durationSets: DurationSet[] = [];

const ACTIVE_SETS = new Map();

function shouldCapture(seriesName: string, eventName: string) {
  const anyActive = (['Console', 'Directory', 'Profile'] as const).some((kind) => {
    const value = atom.config.get(configKey(`performanceTo${kind}`));
    return value !== '' && value !== false;
  });
  if (!anyActive) {
    return false;
  }

  const mask = new RegExp(atom.config.get(configKey('performanceMask')));
  if (!mask.test(`${seriesName}:${eventName}`)) {
    return false;
  }

  return true;
}

const Yardstick = {
  async save() {
    const destDir = atom.config.get(configKey('performanceToDirectory'));
    if (destDir === '' || destDir === undefined || destDir === null) {
      return;
    }
    const fileName = path.join(destDir, `performance-${Date.now()}.json`);

    await new Promise<void>((resolve, reject) => {
      fs.ensureDir(destDir, (err: any) => (err ? reject(err) : resolve()));
    });

    const payload = JSON.stringify(durationSets.map((set) => set.serialize()));
    await fs.writeFile(fileName, payload, { encoding: 'utf8' });

    if (atom.config.get(configKey('performanceToConsole'))) {
      // eslint-disable-next-line no-console
      console.log(
        '%csaved %c%d series to %s',
        'font-weight: bold',
        'font-weight: normal; color: black',
        durationSets.length,
        fileName
      );
    }

    durationSets = [];
  },

  begin(seriesName: string) {
    if (!shouldCapture(seriesName, 'begin')) {
      return;
    }

    const ds = new DurationSet(seriesName);
    ACTIVE_SETS.set(seriesName, ds);
  },

  mark(seriesName: string[] | string, eventName: string) {
    if (Array.isArray(seriesName)) {
      for (let item of seriesName) {
        this.mark(item, eventName);
      }
      return;
    }

    if (!shouldCapture(seriesName, eventName)) {
      return;
    }

    const ds = ACTIVE_SETS.get(seriesName);
    ds?.mark(eventName);
  },

  finish(seriesName: string | string[]) {
    if (Array.isArray(seriesName)) {
      for (let item of seriesName) {
        this.finish(item);
      }
      return;
    }

    if (!shouldCapture(seriesName, 'finish')) {
      return;
    }

    const ds = ACTIVE_SETS.get(seriesName);
    if (ds === undefined) {
      return;
    }
    ds.finish();

    durationSets.push(ds);
    ACTIVE_SETS.delete(seriesName);

    totalMarkCount += ds.getCount();
    if (totalMarkCount >= PERSIST_INTERVAL) {
      totalMarkCount = 0;
      this.save();
    }
  },

  async flush() {
    durationSets.push(...ACTIVE_SETS.values());
    ACTIVE_SETS.clear();
    await this.save();
  }
};

export default Yardstick;
