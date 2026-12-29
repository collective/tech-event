/**
 * What the tests of both add-ons need to compare the blocks with their docs:
 * the `*.block.md` files, which the `@blocks-schema` endpoint returns beside
 * the schema of each block.
 *
 * Only the tests of the add-ons use this file. The package doesn't publish it.
 */
import fs from 'node:fs';
import path from 'node:path';

/**
 * The settings of each block. A page keeps its data when a site changes its
 * frontend, so both add-ons have the same ones.
 */
export const BLOCK_FIELDS: Record<string, string[]> = {
  eventRegistration: ['title', 'buttonLabel'],
  scheduleBlock: [
    'title',
    'displayDayIndex',
    'filterByDay',
    'showPresenterPicture',
    'showPresenterDescription',
  ],
  sponsorsShowcaseBlock: ['title', 'layout', 'levels', 'href', 'label'],
  sponsorLevelBlock: ['title', 'href', 'displayCTA', 'label'],
  levelBenefitsBlock: ['title', 'tableTitle'],
  levelComparisonBlock: ['title', 'tableTitle'],
};

/** Volto adds the field of its styling widget, which Aurora doesn't have. */
export const VOLTO_ONLY_FIELDS: Record<string, string[]> = {
  scheduleBlock: ['styles'],
  sponsorLevelBlock: ['styles'],
};

export interface BlockDocs {
  /** The path of the file, inside the folder that was read. */
  file: string;
  block?: string;
  variation?: string;
  /** The Markdown, without the frontmatter. */
  body: string;
  /** The parsed `json` code blocks. */
  examples: Array<Record<string, unknown>>;
}

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;

/** The `*.block.md` files inside a folder, as the endpoint collects them. */
export function readBlockDocs(folder: string): BlockDocs[] {
  return fs
    .readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter(
      (file) => file.endsWith('.block.md') && !file.includes('node_modules'),
    )
    .sort()
    .map((file) => {
      const markdown = fs.readFileSync(path.join(folder, file), 'utf8');
      const frontmatter = markdown.match(FRONTMATTER)?.[1] ?? '';
      const value = (key: string) =>
        frontmatter.match(new RegExp(`^${key}: *(\\S+)$`, 'm'))?.[1];
      const body = markdown.replace(FRONTMATTER, '').trim();
      return {
        file,
        block: value('block'),
        variation: value('variation'),
        body,
        examples: [...body.matchAll(/```json\n([\s\S]*?)\n```/g)].map(
          ([, json]) => JSON.parse(json),
        ),
      };
    });
}

/** The fields that the docs explain, from the list under `### Fields`. */
export function documentedFields({ body }: BlockDocs): string[] {
  const list = body.match(/### Fields\n([\s\S]*?)(?=\n### |$)/)?.[1] ?? '';
  return [...list.matchAll(/^- `(\w+)`: /gm)].map(([, field]) => field);
}

/** The keys of the block configuration that the docs use, as `{{key}}`. */
export function placeholders({ body }: BlockDocs): string[] {
  return [...body.matchAll(/(?<!\\)\{\{\s*(\w+)\s*\}\}/g)].map(
    ([, key]) => key,
  );
}

interface SchemaField {
  title?: string;
  description?: string;
  default?: unknown;
  type?: string;
  widget?: string;
  isMulti?: boolean;
  choices?: Array<[string, string]>;
}

/** What the reference pages of the documentation say about one setting. */
export interface SettingFacts {
  title: string;
  description?: string;
  /** How the editor sets it: `text`, `boolean`, `choice`, `list`, `link` or `object`. */
  type: string;
  default?: unknown;
  /** The values of a `choice`, with their labels. */
  choices?: Record<string, string>;
}

/** The kind of value of a setting, from the way each add-on declares it. */
function settingType(field: SchemaField): string {
  if (field.type === 'boolean') return 'boolean';
  if (field.widget === 'object_browser') return 'link';
  if (field.type === 'object' || field.widget === 'object') return 'object';
  if (field.isMulti) return 'list';
  return field.choices ? 'choice' : 'text';
}

/**
 * The settings of a block, as `docs/data/blocks` keeps them for the reference
 * pages. The snapshot tests of both add-ons write it from the registry.
 */
export function settingFacts(schema: {
  properties: Record<string, unknown>;
}): Record<string, SettingFacts> {
  return Object.fromEntries(
    Object.entries(schema.properties).map(([name, property]) => {
      const field = property as SchemaField;
      const type = settingType(field);
      return [
        name,
        {
          title: field.title ?? name,
          description: field.description,
          type,
          default: field.default,
          choices:
            type === 'choice'
              ? Object.fromEntries(field.choices ?? [])
              : undefined,
        },
      ];
    }),
  );
}
