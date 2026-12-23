
export type Compare<T> = (a: T, b: T) => number;

/**
 * Ordenamiento burbuja: O(n²).
 */
export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];

  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;

    for (let i = 0; i < end; i++) {
      if (compare(result[i] as T, result[i + 1] as T) > 0) {
        [result[i], result[i + 1]] = [result[i + 1] as T, result[i] as T];
        swapped = true;
      }
    }

    if (!swapped) break;
  }

  return result;
}

/**
 * Ordenamiento por mezcla: O(n log n).
 * Es estable: conserva el orden de los elementos iguales.
 */
export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) return [...items];

  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle), compare);
  const right = mergeSort(items.slice(middle), compare);

  const result: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    if (compare(left[i] as T, right[j] as T) <= 0) {
      result.push(left[i++] as T);
    } else {
      result.push(right[j++] as T);
    }
  }

  while (i < left.length) result.push(left[i++] as T);
  while (j < right.length) result.push(right[j++] as T);

  return result;
}

/**
 * Ordenamiento rápido: O(n log n) promedio.
 * Usa una estrategia iterativa con partición de tres vías.
 */
export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  const stack: Array<[number, number]> = [[0, result.length - 1]];

  while (stack.length > 0) {
    const [low, high] = stack.pop() as [number, number];
    if (low >= high) continue;

    const middle = low + Math.floor((high - low) / 2);
    const pivot = result[middle] as T;

    let less = low;
    let current = low;
    let greater = high;

    while (current <= greater) {
      const order = compare(result[current] as T, pivot);

      if (order < 0) {
        [result[less], result[current]] = [result[current] as T, result[less] as T];
        less++;
        current++;
      } else if (order > 0) {
        [result[current], result[greater]] = [result[greater] as T, result[current] as T];
        greater--;
      } else {
        current++;
      }
    }

    const leftSize = less - low;
    const rightSize = high - greater;

    // Procesa primero la partición pequeña para controlar la memoria de la pila.
    if (leftSize < rightSize) {
      if (greater + 1 < high) stack.push([greater + 1, high]);
      if (low < less - 1) stack.push([low, less - 1]);
    } else {
      if (low < less - 1) stack.push([low, less - 1]);
      if (greater + 1 < high) stack.push([greater + 1, high]);
    }
  }

  return result;
}
