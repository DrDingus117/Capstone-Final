// Run with:  node --test structures/
const test = require('node:test');
const assert = require('node:assert');
const { HashTable } = require('./hash-table');
const { ArrayQueue, LinkedListQueue } = require('./queue');

test('hash table: insert, search, update, delete', () => {
  const t = new HashTable();
  t.set('apple', 1).set('grape', 2).set('pear', 3);
  assert.strictEqual(t.size, 3);
  assert.strictEqual(t.get('grape'), 2);
  assert.strictEqual(t.get('missing'), undefined);
  t.set('grape', 20);
  assert.strictEqual(t.get('grape'), 20);
  assert.strictEqual(t.size, 3);
  assert.strictEqual(t.delete('apple'), true);
  assert.strictEqual(t.delete('apple'), false);
  assert.strictEqual(t.has('apple'), false);
  assert.strictEqual(t.size, 2);
});

test('hash table: collisions share a bucket and still work', () => {
  const t = new HashTable(1, 100); // one bucket: every key collides
  for (const k of ['a', 'b', 'c', 'd']) t.set(k, k.toUpperCase());
  assert.strictEqual(t.stats().longestChain, 4);
  assert.strictEqual(t.get('c'), 'C');
  assert.strictEqual(t.delete('b'), true);   // middle of the chain
  assert.strictEqual(t.delete('d'), true);   // head of the chain
  assert.deepStrictEqual([...t.keys()].sort(), ['a', 'c']);
});

test('hash table: grows and keeps every entry', () => {
  const t = new HashTable(4);
  for (let i = 0; i < 1000; i++) t.set('key' + i, i);
  assert.strictEqual(t.size, 1000);
  assert.ok(t.capacity > 4);
  assert.ok(t.stats().loadFactor <= 0.75);
  for (let i = 0; i < 1000; i++) assert.strictEqual(t.get('key' + i), i);
  assert.strictEqual([...t].length, 1000);
});

for (const [name, Queue] of [['array queue', ArrayQueue], ['linked-list queue', LinkedListQueue]]) {
  test(name + ': enqueue, dequeue, peek, traverse', () => {
    const q = new Queue();
    assert.strictEqual(q.dequeue(), undefined); // empty edge case
    assert.strictEqual(q.peek(), undefined);
    assert.strictEqual(q.isEmpty(), true);
    q.enqueue(1).enqueue(2).enqueue(3);
    assert.strictEqual(q.size, 3);
    assert.strictEqual(q.peek(), 1);
    assert.deepStrictEqual([...q], [1, 2, 3]);
    assert.strictEqual(q.dequeue(), 1);
    assert.strictEqual(q.dequeue(), 2);
    assert.strictEqual(q.dequeue(), 3);
    assert.strictEqual(q.dequeue(), undefined);
    q.enqueue(9); // reusable after emptying
    assert.deepStrictEqual([...q], [9]);
  });

  test(name + ': search and remove from the middle, front, and back', () => {
    const q = new Queue();
    [10, 20, 30, 40].forEach((x) => q.enqueue(x));
    assert.strictEqual(q.find((x) => x > 25), 30);
    assert.strictEqual(q.find((x) => x > 99), undefined);
    assert.strictEqual(q.remove(20), true);  // middle
    assert.strictEqual(q.remove(40), true);  // back
    assert.strictEqual(q.remove(10), true);  // front
    assert.strictEqual(q.remove(99), false);
    assert.deepStrictEqual([...q], [30]);
    q.enqueue(50);                            // back pointer still correct after removing the old back
    assert.deepStrictEqual([...q], [30, 50]);
  });
}
