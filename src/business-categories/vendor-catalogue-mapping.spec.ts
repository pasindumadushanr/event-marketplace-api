import { ExistingCategory, planVendorCatalogueMapping } from './vendor-catalogue-mapping';

const row = (id: string, name: string, slug: string, parentId: string | null = null, status = 'ACTIVE'): ExistingCategory => ({ id, name, slug, parentId, status });

it('reuses exactly matching categories without proposing changes to vendor selections or URLs', () => {
  const categories = [
    row('venues-uuid', 'Venues & Locations', 'venues-locations'),
    row('banquet-uuid', 'Banquet & Reception Halls', 'banquet-reception-halls', 'venues-uuid'),
    row('venue-service', 'Ballrooms', 'ballrooms', 'banquet-uuid'),
  ];
  const original = structuredClone(categories);
  const result = planVendorCatalogueMapping(categories, [
    { id: 'banquet-uuid', primary: 3, additional: 2 },
    { id: 'missing-category', primary: 0, additional: 1 },
  ]);
  expect(result.rows.map((item) => item.decision)).toEqual(['reuse-id', 'reuse-id', 'reuse-id']);
  expect(result.rows[1]).toMatchObject({ id: 'banquet-uuid', slug: 'banquet-reception-halls', primary: 3, additional: 2 });
  expect(result.danglingReferences).toEqual([{ id: 'missing-category', primary: 0, additional: 1 }]);
  expect(categories).toEqual(original);
});

it('flags splits and renamed groups for review, without guessing from broad assignments', () => {
  const result = planVendorCatalogueMapping([
    row('style', 'Floral & Event Styling', 'floral-event-styling'),
    row('planner', 'Wedding Planning', 'wedding-planning', 'style'),
    row('other', 'Custom Category', 'custom-category'),
    row('broken', 'Broken', 'broken', 'not-a-parent'),
  ]);
  expect(result.rows.find((item) => item.id === 'style')).toMatchObject({ decision: 'review', target: null, candidates: [{ root: 'MC008' }, { root: 'MC014' }] });
  expect(result.rows.find((item) => item.id === 'planner')).toMatchObject({ decision: 'review', target: null, candidates: [{ code: 'WP001' }, { code: 'WP003' }] });
  expect(result.rows.find((item) => item.id === 'other')?.decision).toBe('keep-legacy');
  expect(result.rows.find((item) => item.id === 'broken')?.decision).toBe('review');
  expect(result.duplicateDraftNames.some(({ name }) => name === 'Body Massage')).toBe(true);
});

it('does not merge duplicate matches or reuse their children', () => {
  const plan = planVendorCatalogueMapping([
    row('a', 'Venues & Locations', 'venues-locations'),
    row('b', 'Venues and Locations', 'mc001-venues-and-locations'),
    row('child', 'Banquet & Reception Halls', 'banquet-reception-halls', 'a'),
  ]);
  expect(plan.rows.every((entry) => entry.decision === 'review' && !entry.target)).toBe(true);
});
