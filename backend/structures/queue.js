// QUEUE: first in, first out (FIFO). Two implementations of the same interface.
//   enqueue(x)  insert at the back          dequeue()  remove from the front
//   peek()      look at the front           find(fn)   search          remove(x)  delete a value
//   size / isEmpty()                        iteration  traversal (front to back)

// ---------------------------------------------------------------------------
// 1) ARRAY QUEUE
//
// How it is stored in memory: one contiguous block, items sit side by side by index.
//   index:  0    1    2    3
//          [ a ][ b ][ c ][ d ]      front = index 0, back = index length - 1
//
// Removing the front means every other item must move one slot to the left.
// That shifting is written out by hand below so the cost is visible.
//
// Big O: enqueue O(1) amortized | dequeue O(n) | peek O(1) | find O(n) | remove O(n)
// Memory: O(n). Items are packed together (no extra pointers), but the block is
//         reallocated when it fills up.
class ArrayQueue {
  constructor() { this.items = []; this.length = 0; }

  enqueue(value) { this.items[this.length++] = value; return this; }

  dequeue() {
    if (this.length === 0) return undefined;
    const front = this.items[0];
    for (let i = 1; i < this.length; i++) this.items[i - 1] = this.items[i]; // shift left: O(n)
    this.items.length = --this.length;
    return front;
  }

  peek() { return this.length === 0 ? undefined : this.items[0]; }
  isEmpty() { return this.length === 0; }
  get size() { return this.length; }

  find(predicate) {
    for (let i = 0; i < this.length; i++) if (predicate(this.items[i])) return this.items[i];
    return undefined;
  }

  remove(value) {
    for (let i = 0; i < this.length; i++) {
      if (this.items[i] === value) {
        for (let j = i + 1; j < this.length; j++) this.items[j - 1] = this.items[j];
        this.items.length = --this.length;
        return true;
      }
    }
    return false;
  }

  *[Symbol.iterator]() { for (let i = 0; i < this.length; i++) yield this.items[i]; }
}

// ---------------------------------------------------------------------------
// 2) LINKED-LIST QUEUE
//
// How it is stored in memory: separate nodes scattered in memory, joined by references.
//   head -> [a|next] -> [b|next] -> [c|next] -> null        tail points at [c]
//
// The queue keeps references to BOTH ends, so adding at the back and removing at the
// front never touch the other nodes.
//
// Big O: enqueue O(1) | dequeue O(1) | peek O(1) | find O(n) | remove O(n)
// Memory: O(n). Each item also stores a "next" reference, so it uses more memory per
//         item than the array, and the nodes are not next to each other in memory.
class ListNode {
  constructor(value) { this.value = value; this.next = null; }
}

class LinkedListQueue {
  constructor() { this.head = null; this.tail = null; this.length = 0; }

  enqueue(value) {
    const node = new ListNode(value);
    if (this.tail === null) this.head = this.tail = node;
    else { this.tail.next = node; this.tail = node; }
    this.length++;
    return this;
  }

  dequeue() {
    if (this.head === null) return undefined;
    const node = this.head;
    this.head = node.next;
    if (this.head === null) this.tail = null;
    this.length--;
    return node.value;
  }

  peek() { return this.head === null ? undefined : this.head.value; }
  isEmpty() { return this.length === 0; }
  get size() { return this.length; }

  find(predicate) {
    for (let n = this.head; n !== null; n = n.next) if (predicate(n.value)) return n.value;
    return undefined;
  }

  remove(value) {
    let prev = null;
    for (let n = this.head; n !== null; prev = n, n = n.next) {
      if (n.value === value) {
        if (prev === null) this.head = n.next; else prev.next = n.next;
        if (n === this.tail) this.tail = prev;
        this.length--;
        return true;
      }
    }
    return false;
  }

  *[Symbol.iterator]() { for (let n = this.head; n !== null; n = n.next) yield n.value; }
}

module.exports = { ArrayQueue, LinkedListQueue };
