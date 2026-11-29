# Data Structures Report

This report covers the data structures written for the Autism Information Portal API. They are plain JavaScript classes in `backend/structures/` (no libraries), and the API uses them for real features.

| Structure | Implementations | Used for |
|---|---|---|
| Hash table | separate chaining (`hash-table.js`) | The Glossary search index: word to topic ids |
| Queue | array-based and linked-list-based (`queue.js`) | The "Recent activity" feed (linked list) |
| Linked list | the nodes inside the hash-table chains and the linked-list queue | Collision chains, queue storage |

Run the tests with `npm run test:structures` and the comparison with `npm run benchmark`, both inside `backend/`.

## 1. How each structure is stored in memory

### Hash table (separate chaining)

```
buckets (an array of references)
  index 0:  null
  index 1:  [ "noise" | ids ] -> [ "sound" | ids ] -> null     (two keys collided in bucket 1)
  index 2:  [ "routine" | ids ] -> null
  index 3:  null
```

- `buckets` is one array. Each slot holds a reference to the first node of a chain, or `null`.
- Each node stores `{ key, value, next }`, where `next` points to the next node in that bucket.
- The hash function (djb2) turns a key into a number, and `number % capacity` picks the bucket.
- When `size / capacity` goes above 0.75, the table doubles its buckets and re-inserts every node, so chains stay short.

### Array queue

```
index:  0     1     2     3
       [ a ] [ b ] [ c ] [ d ]        front = index 0, back = last index
```

The items sit side by side in one block. Removing the front item means every other item moves one slot left.

### Linked-list queue

```
head -> [ a | next ] -> [ b | next ] -> [ c | next ] -> null
                                          ^
                                         tail
```

Each item is its own node, joined by references. The queue keeps a reference to both ends, so adding at the back and removing at the front touch only one node.

## 2. Operations

| Operation | Hash table | Queue (both versions) |
|---|---|---|
| Insert | `set(key, value)` | `enqueue(value)` |
| Delete | `delete(key)` | `dequeue()` removes the front, `remove(value)` removes any item |
| Search | `get(key)`, `has(key)` | `find(predicate)`, `peek()` |
| Traverse | `entries()`, `keys()`, `for...of` | `for...of` (front to back) |

The tests (`structures.test.js`) cover empty-queue edge cases, removing from the front, middle, and back, updating an existing key, and a table forced into one bucket so every key collides.

## 3. Big O analysis

n = number of items. For the hash table, capacity = number of buckets.

| Operation | Hash table | Array queue | Linked-list queue |
|---|---|---|---|
| Insert | O(1) average, O(n) worst | O(1) amortized | O(1) |
| Delete (front for queues) | O(1) average, O(n) worst | O(n) | O(1) |
| Search | O(1) average, O(n) worst | O(n) | O(n) |
| Traverse | O(capacity + n) | O(n) | O(n) |
| Memory | O(capacity + n) | O(n) | O(n), with a larger constant |

Notes:
- The hash table's worst case happens when every key lands in one bucket, so the chain is as long as the table. With a good hash and a load factor of 0.75 or less, chains stay short. The tests include that worst case.
- Resizing costs O(n), but it happens only when the table doubles, so each insert is still O(1) amortized.
- Array queue dequeue is O(n) because every remaining item shifts left. The code does the shifting in a visible loop.
- Memory is O(n) for both queues. The linked list stores an extra `next` reference with every item and the nodes are scattered in memory, so it uses more memory per item. The array keeps items packed together but has to be reallocated when it fills.

## 4. Comparing the two queue implementations

Both queues have the same operations, so either can be used. The difference is in dequeue:

- **Array queue:** compact, simple, and fast to add to. Removing from the front gets slower as the queue grows.
- **Linked-list queue:** every operation at the ends is O(1), at the cost of one extra reference per item.

`npm run benchmark` enqueues n items and then dequeues all of them, for several sizes. Paste your results here:

| n | Array queue (ms) | Linked-list queue (ms) |
|---|---|---|
| 1,000 | | |
| 5,000 | | |
| 20,000 | | |
| 50,000 | | |

What to expect: the array queue's time should grow much faster than the linked list's, roughly four times slower for each doubling of n. That's because n dequeues that each shift n items cost O(n squared) in total, while the linked list stays linear.

**Which one the app uses:** the recent-activity feed uses the linked-list queue. It adds an event at the back and, when more than 10 are stored, removes the oldest from the front. Both are O(1), which is the case the linked list is best at.

## 5. How the app uses them

- **Search (hash table).** `GET /api/search?q=word` looks each word up in a hash table that maps a word to the topic ids containing it, so it doesn't scan every topic. The index is built the first time someone searches and rebuilt after topics change. Building it is O(W) for W total words, and a one-word search is O(1) on average.
- **Recent activity (linked-list queue).** Every successful add, edit, or delete is enqueued, and the oldest is dequeued past 10. `GET /api/activity` returns them, and the Analytics page shows them. The feed is kept in memory, so it starts empty when the API restarts.

## 6. Limitations

- The search matches whole words only, so "overs" does not find "overstimulation". Prefix search would need a different structure, such as a trie.
- The hash function is simple. It is fine for words, but not designed to resist someone choosing keys that collide on purpose.
- The recent-activity feed is not saved to the database.
