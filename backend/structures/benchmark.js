// Compares the two queue implementations. Run with:  node structures/benchmark.js
const { ArrayQueue, LinkedListQueue } = require('./queue');

function time(label, fn) {
  const start = process.hrtime.bigint();
  fn();
  return Number(process.hrtime.bigint() - start) / 1e6; // milliseconds
}

console.log('Time to enqueue n items, then dequeue all n (milliseconds)\n');
console.log('n'.padEnd(10) + 'array queue'.padEnd(16) + 'linked-list queue');
for (const n of [1000, 5000, 20000, 50000]) {
  const a = time('array', () => { const q = new ArrayQueue(); for (let i = 0; i < n; i++) q.enqueue(i); while (!q.isEmpty()) q.dequeue(); });
  const l = time('list', () => { const q = new LinkedListQueue(); for (let i = 0; i < n; i++) q.enqueue(i); while (!q.isEmpty()) q.dequeue(); });
  console.log(String(n).padEnd(10) + a.toFixed(2).padEnd(16) + l.toFixed(2));
}
console.log('\nThe array queue gets much slower as n grows, because every dequeue shifts all the items left (O(n) each, O(n^2) in total).');
console.log('The linked-list queue grows in a straight line, because each dequeue is O(1).');
