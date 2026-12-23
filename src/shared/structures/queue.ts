
/**
 * Cola FIFO (First In, First Out).
 * Implementada mediante nodos enlazados para que enqueue y dequeue
 * tengan complejidad O(1).
 */

interface QueueNode<T> {
  value: T;
  next: QueueNode<T> | null;
}

export class Queue<T> {
  private front: QueueNode<T> | null = null;
  private rear: QueueNode<T> | null = null;
  private count = 0;

  enqueue(value: T): void {
    const newNode: QueueNode<T> = {
      value,
      next: null,
    };

    if (this.rear === null) {
      this.front = newNode;
      this.rear = newNode;
    } else {
      this.rear.next = newNode;
      this.rear = newNode;
    }

    this.count++;
  }

  dequeue(): T | undefined {
    if (this.front === null) {
      return undefined;
    }

    const value = this.front.value;
    this.front = this.front.next;
    this.count--;

    if (this.front === null) {
      this.rear = null;
    }

    return value;
  }

  peek(): T | undefined {
    return this.front?.value;
  }

  get size(): number {
    return this.count;
  }

  isEmpty(): boolean {
    return this.count === 0;
  }

  clear(): void {
    this.front = null;
    this.rear = null;
    this.count = 0;
  }
}
