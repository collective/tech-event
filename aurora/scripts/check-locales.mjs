// Checks the catalogs of the Aurora add-on: each `locales/<language>/common.json`
// is a flat JSON object of strings, and every language has the same keys as
// the first one. Plone Aurora has no message extraction, so the catalogs are
// kept by hand.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const addon = resolve(process.argv[2] ?? '../packages/aurora-techevent');
const localesDir = join(addon, 'locales');

if (!existsSync(localesDir)) {
  console.error(`No locales folder in ${localesDir}`);
  process.exit(1);
}

const languages = readdirSync(localesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

if (languages.length === 0) {
  console.error(`No language folder in ${localesDir}`);
  process.exit(1);
}

const catalogs = new Map();
let problems = 0;

for (const language of languages) {
  const file = join(localesDir, language, 'common.json');
  let data;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    console.error(`${file}: ${error.message}`);
    problems += 1;
    continue;
  }
  for (const [key, value] of Object.entries(data)) {
    if (typeof value !== 'string' || value.trim() === '') {
      console.error(`${file}: "${key}" is not a non-empty string`);
      problems += 1;
    }
  }
  catalogs.set(language, new Set(Object.keys(data)));
}

const [reference, ...others] = [...catalogs.keys()];
for (const language of others) {
  for (const key of catalogs.get(reference)) {
    if (!catalogs.get(language).has(key)) {
      console.error(`${language}: missing "${key}" (in ${reference})`);
      problems += 1;
    }
  }
  for (const key of catalogs.get(language)) {
    if (!catalogs.get(reference).has(key)) {
      console.error(`${language}: extra "${key}" (not in ${reference})`);
      problems += 1;
    }
  }
}

if (problems > 0) {
  console.error(`${problems} problem(s) in the catalogs`);
  process.exit(1);
}
console.log(`Catalogs in sync: ${languages.join(', ')} (${catalogs.get(reference).size} keys)`);
