import { describe, it, expect } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';
import { Queue } from '../../src/shared/structures/queue.js';
import { Stack } from '../../src/shared/structures/stack.js';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<number>();

    list.append(2);
    list.prepend(1);
    list.append(3);

    expect(list.toArray()).toEqual([1, 2, 3]);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();

    list.append(1);
    list.append(2);
    list.append(3);

    expect(list.removeAt(1)).toBe(2);
    expect(list.toArray()).toEqual([1, 3]);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();

    list.append('A');
    list.append('B');
    list.append('C');

    expect(list.toArray()).toEqual(['A', 'B', 'C']);
  });
});

describe('Stack (H3.2)', () => {
  it('push y pop trabajan en orden LIFO', () => {
    const stack = new Stack<number>();

    stack.push(10);
    stack.push(20);
    stack.push(30);

    expect(stack.pop()).toBe(30);
    expect(stack.pop()).toBe(20);
    expect(stack.pop()).toBe(10);
  });

  it('peek consulta el último elemento sin eliminarlo', () => {
    const stack = new Stack<string>();

    stack.push('primero');
    stack.push('último');

    expect(stack.peek()).toBe('último');
    expect(stack.size).toBe(2);
  });

  it('pop devuelve undefined cuando la pila está vacía', () => {
    const stack = new Stack<number>();

    expect(stack.pop()).toBeUndefined();
  });

  it('clear elimina todos los elementos', () => {
    const stack = new Stack<number>();

    stack.push(1);
    stack.push(2);
    stack.clear();

    expect(stack.isEmpty()).toBe(true);
    expect(stack.size).toBe(0);
  });

  it('permite simular deshacer y rehacer con dos pilas', () => {
    const undoStack = new Stack<string>();
    const redoStack = new Stack<string>();

    undoStack.push('estado inicial');
    undoStack.push('estado modificado');

    const previousState = undoStack.pop();

    if (previousState) {
      redoStack.push(previousState);
    }

    expect(undoStack.pop()).toBe('estado inicial');
    expect(redoStack.pop()).toBe('estado modificado');
  });
});


describe('Queue (H3.3)', () => {
  it('enqueue y dequeue respetan el orden FIFO', () => {
    const queue = new Queue<number>();

    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    expect(queue.dequeue()).toBe(10);
    expect(queue.dequeue()).toBe(20);
    expect(queue.dequeue()).toBe(30);
  });

  it('dequeue procesa 100.000 elementos sin perder el orden', () => {
    const queue = new Queue<number>();

    for (let i = 0; i < 100_000; i++) {
      queue.enqueue(i);
    }

    expect(queue.size).toBe(100_000);

    for (let i = 0; i < 100_000; i++) {
      expect(queue.dequeue()).toBe(i);
    }

    expect(queue.isEmpty()).toBe(true);
  });

  it('peek consulta el primer elemento sin eliminarlo', () => {
    const queue = new Queue<string>();

    queue.enqueue('primero');
    queue.enqueue('segundo');

    expect(queue.peek()).toBe('primero');
    expect(queue.size).toBe(2);
  });

  it('dequeue devuelve undefined cuando está vacía', () => {
    const queue = new Queue<number>();

    expect(queue.dequeue()).toBeUndefined();
  });
});


describe('HashTable (H3.4)', () => {
  it.todo('set y get guardan y recuperan por clave');
  it.todo('resuelve colisiones sin perder datos');
  it.todo('crece (rehash) al superar el factor de carga');
  it.todo('busca en tiempo constante promedio con 10.000 claves');
})