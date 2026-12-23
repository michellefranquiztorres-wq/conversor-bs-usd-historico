
import type { Compare } from './sort.ts';

/**
 * Búsqueda binaria: O(log n).
 * El arreglo debe estar ordenado con la misma función de comparación.
 * Devuelve el índice del elemento o -1 si no existe.
 */
export function binarySearch<T>(
  sorted: readonly T[],
  target: T,
  compare: Compare<T>,
): number {
  let left = 0;
  let right = sorted.length - 1;

  while (left <= right) {
    const middle = left + Math.floor((right - left) / 2);
    const result = compare(sorted[middle] as T, target);

    if (result === 0) {
      return middle;
    }

    if (result < 0) {
      left = middle + 1;
    } else {
      right = middle - 1;
    }
  }

  return -1;
}
