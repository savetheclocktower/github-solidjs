import { nameToEmoji } from 'gemoji';

/**
 * Replaces `:shortcode:`s in `text` with their emoji, using GitHub's own list
 * of shortcodes (via `gemoji`), so text renders as it does on GitHub.
 * Shortcodes GitHub doesn't know are left alone.
 */
export function emojify(text: string) {
  return text.replace(
    /:([\w+-]+):/g,
    (match, name: string) => nameToEmoji[name] ?? match
  );
}
