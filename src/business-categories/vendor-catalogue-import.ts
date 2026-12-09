import { Prisma } from '@prisma/client';
import { vendorCatalogueDraft } from './vendor-catalogue-draft';
import type { ExistingCategory } from './vendor-catalogue-mapping';

type ImportTarget = { name: string; slug: string; parentSlug: string | null; sortOrder: number };
const sharedGroupNames = new Set(['Facial & Skin Care', 'Body Care, Spa & Wellness']);
const groupQualifiers: Record<string, string> = { MC003: 'Bridal', MC004: 'Groom' };

function importTargets(): ImportTarget[] {
  const roots = vendorCatalogueDraft.map((root, index) => ({ name: root.name, slug: root.slug, parentSlug: null, sortOrder: index + 1 }));
  const groups = vendorCatalogueDraft.flatMap((root) => root.groups.map((group, index) => ({
    // Group #9 in MC017 intentionally shares its name with the main category.
    // Keep both records and distinguish their labels for the global name key.
    name: group.name === root.name ? `${group.name} (General)` :
      sharedGroupNames.has(group.name) && groupQualifiers[root.id] ? `${group.name} (${groupQualifiers[root.id]})` : group.name,
    slug: group.slug,
    parentSlug: root.slug,
    sortOrder: index + 1,
  })));
  const all = [...roots, ...groups];
  if (new Set(all.map((target) => target.name)).size !== all.length || new Set(all.map((target) => target.slug)).size !== all.length)
    throw new Error('The draft contains conflicting category names or slugs; resolve them before importing.');
  return all;
}

export const catalogueImportSelect = { id: true, name: true, slug: true, parentId: true, status: true } as const;

export function previewVendorCatalogueImport(existing: ExistingCategory[]) {
  const names = new Map(existing.map((row) => [row.name, row]));
  const slugs = new Map(existing.map((row) => [row.slug, row]));
  const planned = new Map<string, { target: ImportTarget; action: 'reuse' | 'create' | 'blocked'; existingId?: string; reason?: string }>();
  for (const target of importTargets()) {
    const parent = target.parentSlug ? planned.get(target.parentSlug) : undefined;
    const bySlug = slugs.get(target.slug);
    const byName = names.get(target.name);
    const match = bySlug ?? byName;
    const sameNode = !bySlug || !byName || bySlug.id === byName.id;
    const parentId = parent?.existingId ?? null;
    const matchesParent = !target.parentSlug ? match?.parentId === null : !!parentId && match?.parentId === parentId;
    if (target.parentSlug && (!parent || parent.action === 'blocked')) {
      planned.set(target.slug, { target, action: 'blocked', reason: 'The parent category has a conflict.' });
    } else if (!match) {
      planned.set(target.slug, { target, action: 'create' });
    } else if (sameNode && match.name === target.name && match.status === 'ACTIVE' && matchesParent) {
      planned.set(target.slug, { target, action: 'reuse', existingId: match.id });
    } else {
      planned.set(target.slug, { target, action: 'blocked', reason: 'An existing row uses this name or slug with a different parent, name, or status.' });
    }
  }
  const rows = [...planned.values()];
  return {
    rows,
    create: rows.filter((row) => row.action === 'create').length,
    reuse: rows.filter((row) => row.action === 'reuse').length,
    blocked: rows.filter((row) => row.action === 'blocked').length,
  };
}

type CategoryTransaction = Pick<Prisma.TransactionClient, 'businessCategory'>;

// Call inside a serializable transaction. This code intentionally has no
// update, delete or vendor-table operation; an error rolls back both batches.
export async function addVendorCatalogue(tx: CategoryTransaction) {
  const existing = await tx.businessCategory.findMany({ select: catalogueImportSelect });
  const plan = previewVendorCatalogueImport(existing);
  if (plan.blocked) throw new Error(`${plan.blocked} catalogue entries are blocked. Run the read-only preview before applying.`);
  const create = plan.rows.filter((row) => row.action === 'create');
  const ids = new Map(plan.rows.flatMap((row) => row.existingId ? [[row.target.slug, row.existingId] as const] : []));
  const roots = create.filter(({ target }) => !target.parentSlug).map(({ target }) => ({ name: target.name, slug: target.slug, sortOrder: 100 + target.sortOrder, status: 'ACTIVE' as const }));
  if (roots.length) {
    const inserted = await tx.businessCategory.createMany({ data: roots });
    if (inserted.count !== roots.length) throw new Error('Not all main categories were inserted.');
    const createdRoots = await tx.businessCategory.findMany({ where: { slug: { in: roots.map((root) => root.slug) } }, select: catalogueImportSelect });
    for (const root of createdRoots) ids.set(root.slug, root.id);
  }
  const children = create.flatMap(({ target }) => {
    if (!target.parentSlug) return [];
    const parentId = ids.get(target.parentSlug);
    if (!parentId) throw new Error('A catalogue parent was not found inside the transaction.');
    return [{ name: target.name, slug: target.slug, sortOrder: target.sortOrder, parentId, status: 'ACTIVE' as const }];
  });
  if (children.length) {
    const inserted = await tx.businessCategory.createMany({ data: children });
    if (inserted.count !== children.length) throw new Error('Not all subcategories were inserted.');
  }
  return { created: create.length, reused: plan.reuse };
}
