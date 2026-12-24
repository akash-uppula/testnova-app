export type Placed = { id: string; parent_id: string | null };

/** Root-first ancestors, excluding the node itself. */
export function ancestors<T extends Placed>(nodes: T[], id: string): T[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const path: T[] = [];
  let parent = byId.get(id)?.parent_id;
  while (parent && !path.some((p) => p.id === parent)) {
    const node = byId.get(parent);
    if (!node) break;
    path.unshift(node);
    parent = node.parent_id;
  }
  return path;
}

/** Matching nodes plus the ancestors needed to show where they sit. */
export function filterTree<T extends Placed & { search_terms: string[] }>(nodes: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return nodes;
  const keep = new Set<string>();
  for (const n of nodes) {
    if (n.search_terms.some((t) => t.toLowerCase().includes(q))) {
      keep.add(n.id);
      for (const a of ancestors(nodes, n.id)) keep.add(a.id);
    }
  }
  return nodes.filter((n) => keep.has(n.id));
}

export type Mapping = { fromNodeId: string; toNodeId: string; reviewStatus: string };

/**
 * A learner's own tick on a topic always wins. Otherwise progress is inherited from a
 * retired ID, but only through a reviewed mapping. Unresolved mappings carry nothing.
 */
export function resolveDone(nodeId: string, completions: Map<string, boolean>, mappings: Mapping[]) {
  const own = completions.get(nodeId);
  if (own !== undefined) return { done: own, inherited: false, unresolved: false };
  const earlier = mappings.filter((m) => m.toNodeId === nodeId && completions.get(m.fromNodeId));
  const inherited = earlier.some((m) => m.reviewStatus === "reviewed");
  return { done: inherited, inherited, unresolved: !inherited && earlier.length > 0 };
}
