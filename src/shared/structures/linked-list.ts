// Historia H3.1 - Lista doblemente enlazada

class Node<T> {
  value: T;
  next: Node<T> | null = null;
  prev: Node<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class DoublyLinkedList<T> {
  private head: Node<T> | null = null;
  private tail: Node<T> | null = null;
  private count = 0;

  append(value: T): void {
    const newNode = new Node(value);

    if (this.tail === null) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      newNode.prev = this.tail;
      this.tail.next = newNode;
      this.tail = newNode;
    }

    this.count++;
  }

  prepend(value: T): void {
    const newNode = new Node(value);

    if (this.head === null) {
      this.head = newNode;
      this.tail = newNode;
    } else {
      newNode.next = this.head;
      this.head.prev = newNode;
      this.head = newNode;
    }

    this.count++;
  }

  removeAt(index: number): T | undefined {
    if (!Number.isInteger(index) || index < 0 || index >= this.count) {
      return undefined;
    }

    let current = this.head;

    for (let i = 0; i < index; i++) {
      current = current!.next;
    }

    if (current === null) {
      return undefined;
    }

    if (current.prev !== null) {
      current.prev.next = current.next;
    } else {
      this.head = current.next;
    }

    if (current.next !== null) {
      current.next.prev = current.prev;
    } else {
      this.tail = current.prev;
    }

    this.count--;

    return current.value;
  }

  get size(): number {
    return this.count;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;

    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }

    return result;
  }
}