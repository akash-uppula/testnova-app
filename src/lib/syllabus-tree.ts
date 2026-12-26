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
 * A learner's own tick on a topic always wins. Otherwise progress is inherited from any
 * ancestor retired ID through a chain of reviewed mappings (so ticks survive 2+ version changes).
 * Unresolved mappings never carry progress, and flag the topic if an ancestor was completed.
 */
export function resolveDone(nodeId: string, completions: Map<string, boolean>, mappings: Mapping[]) {
  const own = completions.get(nodeId);
  if (own !== undefined) return { done: own, inherited: false, unresolved: false };

  // Walk backwards through reviewed mappings first (BFS with cycle protection)
  const visited = new Set<string>([nodeId]);
  const queue = [nodeId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const m of mappings) {
      if (m.toNodeId === curr && m.reviewStatus === "reviewed" && !visited.has(m.fromNodeId)) {
        if (completions.get(m.fromNodeId) === true) {
          return { done: true, inherited: true, unresolved: false };
        }
        visited.add(m.fromNodeId);
        queue.push(m.fromNodeId);
      }
    }
  }

  // Check if any unresolved mapping points to this node (or a reviewed ancestor of it) from a completed node
  const unresolved = mappings.some(
    (m) => m.reviewStatus !== "reviewed" && visited.has(m.toNodeId) && resolveDone(m.fromNodeId, completions, mappings).done,
  );
  return { done: false, inherited: false, unresolved };
}
