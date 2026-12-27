import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const styles = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '../styles',
);

/** The old names that work for one more release: `[old, new, stylesheet]`. */
const RENAMED = [
  ['schedule-color', 'color-primary', 'schedule'],
  ['schedule-reverse-color', 'color-on-primary', 'schedule'],
  ['schedule-surface-color', 'color-surface', 'schedule'],
  ['schedule-text-color', 'color-text', 'schedule'],
  ['schedule-font-size', 'font-size', 'schedule'],
  ['schedule-radius', 'radius', 'schedule'],
  ['sessionTile-background-color', 'color-quiet', 'sessions'],
  ['slotInfo-color', 'color-text-soft', 'sessions'],
  ['presenter-category-background-color', 'color-quiet', 'presenters'],
  ['sponsorlevel-border-color', 'color-primary', 'showcase'],
  ['sponsortile-background-main', 'sponsor-background', 'sponsors'],
  ['sponsortile-padding', 'sponsor-padding', 'sponsors'],
  ['sponsortile-max-width', 'sponsor-width', 'sponsors'],
];

describe('the renamed CSS properties', () => {
  it.each(RENAMED)(
    '--techevent-%s is the fallback of --techevent-%s in %s.css',
    (oldName, newName, file) => {
      const css = fs.readFileSync(path.join(styles, `${file}.css`), 'utf8');
      expect(css.replace(/\s+/g, '')).toContain(
        `var(--techevent-${newName},var(--techevent-${oldName},`,
      );
    },
  );
});
