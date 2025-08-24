// Logging methods that are enabled when you want them… and not enabled when
// you don't.

type ConsoleOptions = {
  alwaysLogErrors?: boolean;
  enabled?: boolean;
  color?: boolean | ConsoleTagColor;
};

type ConsoleTagColor = 'green' | 'yellow' | 'blue' | 'magenta' | 'red' | 'cyan';

const COLOR_MAP = {
  green: '#2E7D32',
  yellow: '#F9A825',
  blue: '#1565C0',
  magenta: '#D65B85',
  red: '#C62828',
  cyan: '#0097A7'
};

let currentColorIndex = 0;
const COLOR_POOL: ConsoleTagColor[] = [
  'green',
  'yellow',
  'blue',
  'magenta',
  'red',
  'cyan'
];

class Console {
  #tag = '';
  #color: string | null = null;
  #enabled = false;
  #alwaysLogErrors = false;

  constructor(
    tag = '',
    {
      color = true,
      enabled = false,
      alwaysLogErrors = false
    }: ConsoleOptions = {}
  ) {
    this.#tag = tag;
    if (color) {
      if (typeof color === 'boolean') {
        const colorName = COLOR_POOL[currentColorIndex++ % COLOR_POOL.length];
        this.#color = COLOR_MAP[colorName];
      } else {
        if (color in COLOR_MAP) {
          this.#color = COLOR_MAP[color];
        } else {
          this.#color = color;
        }
      }
    }
    this.#alwaysLogErrors = alwaysLogErrors;
    this.#enabled = enabled;
  }

  setEnabled(shouldEnable: boolean) {
    this.#enabled = shouldEnable;
  }

  inlineLog(...args: unknown[]): true {
    this.log(...args);
    return true;
  }

  time(rawLabel: string): void {
    if (!this.#enabled) return;
    const label = `${this.#tag} ${rawLabel}`;
    return console.time(label);
  }

  timeEnd(rawLabel: string): void {
    if (!this.#enabled) return;
    const label = `${this.#tag} ${rawLabel}`;
    return console.timeEnd(label);
  }

  warn(...args: unknown[]): void {
    if (!this.#enabled) return;
    return console.warn(...this._formatArgs(args));
  }
  log(...args: unknown[]): void {
    if (!this.#enabled) return;
    return console.log(...this._formatArgs(args));
  }
  debug(...args: unknown[]): void {
    if (!this.#enabled) return;
    return console.debug(...this._formatArgs(args));
  }
  error(...args: unknown[]): void {
    if (!this.#enabled && !this.#alwaysLogErrors) return;
    return console.error(...this._formatArgs(args));
  }
  trace(...args: unknown[]): void {
    if (!this.#enabled) return;
    return console.trace(...this._formatArgs(args));
  }

  _formatArgs(originalArgs: unknown[]) {
    const args = [...originalArgs];
    if (this.#color) {
      args.unshift(`color: ${this.#color}`);
      args.unshift(`%c${this.#tag}`);
    } else {
      args.unshift(this.#tag);
    }
    return args;
  }
}
export default Console;
