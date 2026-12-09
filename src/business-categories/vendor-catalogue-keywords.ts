import { CategoryNode, descendantIds, isCategoryActive } from './category-tree';
import { vendorCatalogueDraft } from './vendor-catalogue-draft';

type CatalogNode = CategoryNode & { name: string; slug: string };
type AliasTarget = { root: string; rootName: string; group: string; groupName: string };

function keywordKey(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim();
}

const aliasIndex = new Map<string, AliasTarget[]>();
for (const category of vendorCatalogueDraft) {
  for (const group of category.groups) {
    const target = { root: category.slug, rootName: category.name, group: group.slug, groupName: group.name };
    for (const alias of new Set(group.keywords.map(keywordKey).filter(Boolean))) {
      const list = aliasIndex.get(alias) ?? [];
      list.push(target);
      aliasIndex.set(alias, list);
    }
  }
}

export function vendorCatalogueKeywordIds(nodes: CatalogNode[], query: string) {
  const targets = aliasIndex.get(keywordKey(query)) ?? [];
  const result = new Set<string>();
  const parentById = new Map(nodes.map((node) => [node.id, node]));
  for (const target of targets) {
    const group = nodes.find((node) => {
      if (!node.parentId) return false;
      const parent = parentById.get(node.parentId);
      return parent && !parent.parentId &&
        (parent.slug === target.root || keywordKey(parent.name) === keywordKey(target.rootName)) &&
        (node.slug === target.group || keywordKey(node.name) === keywordKey(target.groupName)) &&
        isCategoryActive(nodes, node.id);
    });
    if (!group) continue;
    for (const id of descendantIds(nodes, group.id)) if (isCategoryActive(nodes, id)) result.add(id);
  }
  return [...result];
}
