import { categorySlug, legacyCategoryTargets, serviceCategoryAliases } from './category-taxonomy';
import { vendorCatalogueDraft } from './vendor-catalogue-draft';

export type ExistingCategory = { id: string; name: string; slug: string; parentId: string | null; status: string };
export type CategoryUsage = { id: string; primary: number; additional: number };
type Target = { name: string; slug: string; code?: string; parentSlug: string | null; root: string; depth: number; path: string[] };

// These are review suggestions, not assignments. A broad old category can
// cover multiple new branches without establishing what any vendor offers.
const rootSuggestions: Record<string, string[]> = {
  'venues-locations': ['MC001', 'MC013'],
  'attire-fashion': ['MC005', 'MC006'],
  'hair-beauty-grooming': ['MC003', 'MC004'],
  'jewellery-accessories': ['MC007', 'MC006'],
  'photography-media': ['MC002'],
  'floral-event-styling': ['MC008', 'MC014'],
  'traditional-legal-rituals': ['MC015'],
  'music-dance-entertainment': ['MC012', 'MC016'],
  'stationery-favors': ['MC011', 'MC010'],
  'cakes-pastries-catering': ['MC009', 'MC010'],
  'wedding-cars-transport': ['MC013'],
  'event-security-crowd-control': ['MC016'],
};

const groupSuggestions: Record<string, string[]> = {
  'wedding-venues-hotels': ['V001', 'V002', 'V003'],
  'photoshoot-locations': ['V005'],
  photographers: ['PV001'], 'wedding-photographers': ['PV001'],
  videographers: ['PV002'], 'cinematography-video': ['PV002'],
  'live-wedding-painters': ['PV008'],
  'bridal-salons-makeup': ['BD001'], 'groom-grooming-salons': ['GD001'],
  'bridal-wear': ['CF001'], 'groom-attire': ['CF002'],
  'dress-designers-tailoring': ['CF006'], 'footwear-accessories': ['FA001', 'FA004'],
  'real-gold-jewellery': ['JO001'],
  'floral-decorators': ['DF002', 'DF003'], 'bouquet-designers': ['DF001'],
  'wedding-planning': ['WP001', 'WP003'], 'event-planners': ['WP001', 'WP003'],
  'wedding-stationery': ['IS001', 'IS002'], 'souvenirs-favors': ['CG004'],
  'wedding-cakes': ['CG001'], 'wedding-cars': ['TT001'], 'guest-transport': ['TT003'],
  'poruwa-cultural-rituals': ['TR002'],
};

function nameKey(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/&/g, ' and ')
    .replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

export function catalogueTargets(): Target[] {
  return vendorCatalogueDraft.flatMap((category) => [
    { name: category.name, slug: category.slug, parentSlug: null, root: category.id, depth: 0, path: [category.name] },
    ...category.groups.flatMap((group) => [
      { name: group.name, slug: group.slug, code: group.code, parentSlug: category.slug, root: category.id, depth: 1, path: [category.name, group.name] },
      ...group.services.map((name) => ({ name, slug: `${group.slug}--${categorySlug(name)}`, parentSlug: group.slug, root: category.id, depth: 2, path: [category.name, group.name, name] })),
    ]),
  ]);
}

export function planVendorCatalogueMapping(categories: ExistingCategory[], usage: CategoryUsage[] = []) {
  const targets = catalogueTargets();
  const byId = new Map(categories.map((row) => [row.id, row]));
  const uses = new Map(usage.map((row) => [row.id, row]));
  const targetBySlug = new Map(targets.map((row) => [row.slug, row]));
  const decisions = new Map<string, {
    decision: 'reuse-id' | 'review' | 'keep-legacy';
    target: Target | null;
    candidates: Target[];
    reason: string;
  }>();

  const pathTo = (row: ExistingCategory) => {
    const path = [row];
    const seen = new Set([row.id]);
    let parent = row.parentId;
    while (parent) {
      const node = byId.get(parent);
      if (!node || seen.has(parent)) return null;
      seen.add(parent);
      path.unshift(node);
      parent = node.parentId;
    }
    return path;
  };

  const ordered = categories.map((row) => ({ row, path: pathTo(row) }))
    .sort((a, b) => (a.path?.length ?? 99) - (b.path?.length ?? 99) || a.row.slug.localeCompare(b.row.slug));
  for (const { row, path } of ordered) {
    if (!path) {
      decisions.set(row.id, { decision: 'review', target: null, candidates: [], reason: 'Missing or circular parent; keep the original assignment.' });
      continue;
    }
    const depth = path.length - 1;
    const parent = row.parentId ? decisions.get(row.parentId)?.target : undefined;
    const canonical = targetBySlug.get(row.slug);
    const exact = targets.filter((target) => target.depth === depth &&
      target.parentSlug === (parent?.slug ?? null) &&
      (canonical === target || nameKey(target.name) === nameKey(row.name)));
    if (exact.length === 1 && row.status === 'ACTIVE' && !legacyCategoryTargets[row.slug] && !serviceCategoryAliases[row.slug]) {
      decisions.set(row.id, { decision: 'reuse-id', target: exact[0], candidates: exact, reason: 'Same category under the same mapped parent; retain its existing ID and URL.' });
      continue;
    }
    const rootSlug = path[0].slug;
    const roots = rootSuggestions[rootSlug] ?? rootSuggestions[legacyCategoryTargets[rootSlug]] ?? [];
    const suggestedCodes = groupSuggestions[row.slug] ?? [];
    const candidates = targets.filter((target) => (target.code && suggestedCodes.includes(target.code)) || (target.depth === depth &&
      (roots.includes(target.root) || (parent && parent.slug === target.parentSlug) || target === canonical) &&
      (depth === 0 || nameKey(target.name) === nameKey(row.name) || target === canonical)));
    const review = [...new Map([...exact, ...candidates, ...(candidates.length ? [] : targets.filter((target) => target.depth === 0 && roots.includes(target.root)))].map((target) => [target.slug, target])).values()];
    decisions.set(row.id, {
      decision: review.length ? 'review' : 'keep-legacy', target: null, candidates: review,
      reason: review.length ? 'Scope or parent differs; do not infer services from the original selection.' : 'No verified equivalent; retain the original category and vendor selection.',
    });
  }

  const claimed = new Map<string, string[]>();
  for (const [id, decision] of decisions) if (decision.target) {
    const ids = claimed.get(decision.target.slug) ?? [];
    ids.push(id);
    claimed.set(decision.target.slug, ids);
  }
  // Never merge duplicate claims, or reuse children of a parent that is no
  // longer an unambiguous match.
  for (const { row } of ordered) {
    const decision = decisions.get(row.id)!;
    if (decision.target && ((claimed.get(decision.target.slug)?.length ?? 0) > 1 ||
      categories.some((existing) => existing.id !== row.id &&
        (existing.name === decision.target?.name || existing.slug === decision.target?.slug)) ||
      (row.parentId && decisions.get(row.parentId)?.decision !== 'reuse-id'))) {
      decisions.set(row.id, { ...decision, decision: 'review', target: null, reason: 'Conflicting match in this branch; retain all existing IDs.' });
    }
  }

  const occupiedNames = new Set(categories.map((row) => row.name));
  const names = new Map<string, Target[]>();
  for (const target of targets) {
    const rows = names.get(target.name) ?? [];
    rows.push(target);
    names.set(target.name, rows);
  }
  const rows = ordered.map(({ row, path }) => ({
    ...row,
    oldPath: path?.map((item) => item.name) ?? [row.name],
    primary: uses.get(row.id)?.primary ?? 0,
    additional: uses.get(row.id)?.additional ?? 0,
    ...decisions.get(row.id)!,
  }));
  return {
    rows,
    danglingReferences: usage.filter((row) => !byId.has(row.id)),
    duplicateDraftNames: [...names].filter(([, entries]) => entries.length > 1).map(([name, entries]) => ({ name, paths: entries.map((target) => target.path) })),
    duplicateDraftSlugs: [...new Set(targets.map((target) => target.slug).filter((slug, _, all) => all.indexOf(slug) !== all.lastIndexOf(slug)))],
    existingNameCollisions: targets.filter((target) => occupiedNames.has(target.name) && !rows.some((row) => row.target?.slug === target.slug)).map((target) => target.path),
    summary: {
      existing: rows.length,
      reuseId: rows.filter((row) => row.decision === 'reuse-id').length,
      review: rows.filter((row) => row.decision === 'review').length,
      keepLegacy: rows.filter((row) => row.decision === 'keep-legacy').length,
      draftRoots: vendorCatalogueDraft.length,
      draftGroups: vendorCatalogueDraft.reduce((count, category) => count + category.groups.length, 0),
    },
  };
}
