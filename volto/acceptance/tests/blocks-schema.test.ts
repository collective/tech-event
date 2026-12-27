import { expect, test } from '@playwright/test';

/**
 * The `@blocks-schema` endpoint of the production server describes the blocks
 * of the add-on. The unit tests compare the docs with the schemas; this checks
 * that the build has the docs, and that the server resolves the schemas.
 */
const API = process.env.RAZZLE_API_PATH || 'http://127.0.0.1:55001/plone';

const BLOCKS = [
  'eventRegistration',
  'scheduleBlock',
  'sponsorsShowcaseBlock',
  'sponsorLevelBlock',
  'levelBenefitsBlock',
  'levelComparisonBlock',
];
const ONLY_IN_A_LEVEL = ['sponsorLevelBlock', 'levelBenefitsBlock'];

test('the blocks are described for agents and tools', async ({ request }) => {
  expect((await request.get('/@blocks-schema')).status()).toBe(401);

  const login = await request.post(`${API}/@login`, {
    headers: { Accept: 'application/json' },
    data: { login: 'admin', password: 'secret' },
  });
  const { token } = await login.json();
  const get = async (path: string) => {
    const response = await request.get(path, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    expect(response.status(), path).toBe(200);
    return response.json();
  };

  const { items } = await get('/@blocks-schema');
  for (const id of BLOCKS) {
    const item = items.find((entry: { id: string }) => entry.id === id);
    expect(item?.description, `the description of ${id}`).toMatch(/^Shows /);

    const detail = await get(`/@blocks-schema/${id}`);
    expect(detail.error, `the schema of ${id}`).toBeUndefined();
    for (const field of Object.keys(detail.schema.properties)) {
      expect(detail.docs).toContain(`- \`${field}\`: `);
    }
  }

  const listing = await get('/@blocks-schema/listing');
  const grid = listing.variations.find(
    (variation: { id: string }) => variation.id === 'grid',
  );
  expect(grid.docs).toContain('grid of cards');

  const offered = async (path: string) =>
    (await get(`${path}/@blocks-schema`)).items.map(
      (entry: { id: string }) => entry.id,
    );
  expect(await offered('/sponsor-us/gold')).toEqual(
    expect.arrayContaining(BLOCKS),
  );
  const onAPage = await offered('/sponsor-us');
  expect(onAPage).toContain('sponsorsShowcaseBlock');
  for (const id of ONLY_IN_A_LEVEL) expect(onAPage).not.toContain(id);
});
