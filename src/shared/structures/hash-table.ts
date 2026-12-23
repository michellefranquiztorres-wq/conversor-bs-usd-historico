
/**
 * Tabla Hash propia con encadenamiento para resolver colisiones.
 * Utiliza un arreglo de cubetas y redimensionamiento automático.
 */

interface HashNode<V> {
  key: string;
  value: V;
  next: HashNode<V> | null;
}

export class HashTable<V> {
  private buckets: Array<HashNode<V> | null> = new Array(64).fill(null);
  private count = 0;

  private hash(key: string): number {
    let hash = 0;

    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }

    return hash % this.buckets.length;
  }

  set(key: string, value: V): void {
    const index = this.hash(key);
    let current = this.buckets[index];

    while (current !== null) {
      if (current.key === key) {
        current.value = value;
        return;
      }

      current = current.next;
    }

    const newNode: HashNode<V> = {
      key,
      value,
      next: this.buckets[index],
    };

    this.buckets[index] = newNode;
    this.count++;

    if (this.count / this.buckets.length > 0.75) {
      this.resize();
    }
  }

  get(key: string): V | undefined {
    const index = this.hash(key);
    let current = this.buckets[index];

    while (current !== null) {
      if (current.key === key) {
        return current.value;
      }

      current = current.next;
    }

    return undefined;
  }

  has(key: string): boolean {
    const index = this.hash(key);
    let current = this.buckets[index];

    while (current !== null) {
      if (current.key === key) {
        return true;
      }

      current = current.next;
    }

    return false;
  }

  delete(key: string): boolean {
    const index = this.hash(key);
    let current = this.buckets[index];
    let previous: HashNode<V> | null = null;

    while (current !== null) {
      if (current.key === key) {
        if (previous === null) {
          this.buckets[index] = current.next;
        } else {
          previous.next = current.next;
        }

        this.count--;
        return true;
      }

      previous = current;
      current = current.next;
    }

    return false;
  }

  get size(): number {
    return this.count;
  }

  private resize(): void {
    const oldBuckets = this.buckets;

    this.buckets = new Array(oldBuckets.length * 2).fill(null);
    this.count = 0;

    for (const bucket of oldBuckets) {
      let current = bucket;

      while (current !== null) {
        this.set(current.key, current.value);
        current = current.next;
      }
    }
  }
}
