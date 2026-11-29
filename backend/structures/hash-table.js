// HASH TABLE (separate chaining)
//
// How it is stored in memory:
//   buckets: [ null | Node, null | Node, ... ]     <- one array of references
//   each Node: { key, value, next }                 <- next points to the next Node in that bucket
//
//     index 0:  null
//     index 1:  [apple] -> [grape] -> null          <- two keys landed in the same bucket (a collision)
//     index 2:  [pear] -> null
//
// The hash function turns a key into a number, and "number % capacity" picks the bucket.
// When the table gets too full (size / capacity > maxLoad), it doubles the number of buckets
// and re-inserts every node, so chains stay short.
//
// Big O (n = entries, capacity = buckets). With a good hash and load factor <= 0.75:
//   set / get / has / delete   average O(1), worst case O(n) if every key collides
//   resize                     O(n), but it happens rarely, so set is O(1) amortized
//   traversal (entries)        O(capacity + n)
//   memory                     O(capacity + n): the bucket array plus one node per entry

class Node {
  constructor(key, value, next = null) {
    this.key = key;
    this.value = value;
    this.next = next;
  }
}

class HashTable {
  constructor(capacity = 16, maxLoad = 0.75) {
    this.capacity = capacity;
    this.maxLoad = maxLoad;
    this.buckets = new Array(capacity).fill(null);
    this.size = 0;
  }

  // djb2 string hash: h = h * 33 + character code
  hash(key) {
    const s = String(key);
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h % this.capacity;
  }

  // INSERT (or update if the key exists)
  set(key, value) {
    const i = this.hash(key);
    for (let node = this.buckets[i]; node !== null; node = node.next) {
      if (node.key === key) { node.value = value; return this; }
    }
    this.buckets[i] = new Node(key, value, this.buckets[i]); // new node goes at the front of the chain
    this.size++;
    if (this.size / this.capacity > this.maxLoad) this.resize(this.capacity * 2);
    return this;
  }

  // SEARCH
  get(key) {
    for (let node = this.buckets[this.hash(key)]; node !== null; node = node.next) {
      if (node.key === key) return node.value;
    }
    return undefined;
  }

  has(key) {
    for (let node = this.buckets[this.hash(key)]; node !== null; node = node.next) {
      if (node.key === key) return true;
    }
    return false;
  }

  // DELETE: unlink the node from its chain
  delete(key) {
    const i = this.hash(key);
    let prev = null;
    for (let node = this.buckets[i]; node !== null; prev = node, node = node.next) {
      if (node.key === key) {
        if (prev === null) this.buckets[i] = node.next;
        else prev.next = node.next;
        this.size--;
        return true;
      }
    }
    return false;
  }

  resize(newCapacity) {
    const old = this.buckets;
    this.capacity = newCapacity;
    this.buckets = new Array(newCapacity).fill(null);
    for (const head of old) {
      for (let node = head; node !== null; node = node.next) {
        const i = this.hash(node.key);
        this.buckets[i] = new Node(node.key, node.value, this.buckets[i]);
      }
    }
  }

  // TRAVERSAL: visit every bucket, then every node in its chain
  *entries() {
    for (const head of this.buckets) {
      for (let node = head; node !== null; node = node.next) yield [node.key, node.value];
    }
  }
  *keys() { for (const [k] of this.entries()) yield k; }
  [Symbol.iterator]() { return this.entries(); }

  // For the report: how full the table is and how long the longest chain is
  stats() {
    let longest = 0, used = 0;
    for (const head of this.buckets) {
      let len = 0;
      for (let node = head; node !== null; node = node.next) len++;
      if (len > 0) used++;
      if (len > longest) longest = len;
    }
    return { size: this.size, capacity: this.capacity, bucketsUsed: used, longestChain: longest, loadFactor: this.size / this.capacity };
  }
}

module.exports = { HashTable };
