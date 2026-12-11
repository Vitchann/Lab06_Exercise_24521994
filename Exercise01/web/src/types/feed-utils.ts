import type { Post } from './feed';

export function mergePostDelta(current: Post[], incoming: Post): Post[] {
  return current.some((post) => post._id === incoming._id) ? current : [incoming, ...current];
}
