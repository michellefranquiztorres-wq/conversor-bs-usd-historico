
import { describe, it, expect } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<number>();

    list.append(20);
    list.append(30);
    list.prepend(10);

    expect(list.toArray()).toEqual([10, 20, 30]);
    expect(list.size).toBe(3);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    expect(list.removeAt(1)).toBe(20);
    expect(list.toArray()).toEqual([10, 30, 40]);

    expect(list.removeAt(0)).toBe(10);
    expect(list.toArray()).toEqual([30, 40]);

    expect(list.removeAt(1)).toBe(40);
    expect(list.toArray()).toEqual([30]);
    expect(list.size).toBe(1);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();

    list.append('Primero');
    list.append('Segundo');
    list.append('Tercero');

    expect(list.toArray()).toEqual([
      'Primero',
      'Segundo',
      'Tercero'
    ]);
  });
});

describe('Queue (H3.3)', () => {
  it.todo('dequeue devuelve en el mismo orden en que entraron (FIFO)');
  it.todo('dequeue es O(1) con 100.000 elementos');
});

describe('HashTable (H3.4)', () => {
  it.todo('set y get guardan y recuperan por clave');
  it.todo('resuelve colisiones sin perder datos');
  it.todo('crece (rehash) al superar el factor de carga');
  it.todo('busca en tiempo constante promedio con 10.000 claves');
});
